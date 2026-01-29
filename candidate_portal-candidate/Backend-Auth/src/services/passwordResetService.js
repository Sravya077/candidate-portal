import { getUsersCollection } from '../db/index.js';
import { find, findOne, insertOne, updateOne, deleteOne } from '../db/mysql.js';
import crypto from 'crypto';

/**
 * Create password reset tokens table if it doesn't exist
 */
async function ensurePasswordResetTokensTable(organizationId) {
    const usersCollection = await getUsersCollection(organizationId);
    const connection = await usersCollection.pool.getConnection();

    try {
        await connection.execute(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        token VARCHAR(255) NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        used BOOLEAN DEFAULT FALSE,
        INDEX idx_token (token),
        INDEX idx_user_id (user_id),
        INDEX idx_expires_at (expires_at)
      )
    `);
    } finally {
        connection.release();
    }
}

/**
 * Generate a secure reset token
 */
export function generateResetToken() {
    return crypto.randomBytes(32).toString('hex');
}

/**
 * Create a password reset token for a user
 */
export async function createPasswordResetToken(userId, organizationId = 'superadmin') {
    await ensurePasswordResetTokensTable(organizationId);

    const usersCollection = await getUsersCollection(organizationId);
    const connection = await usersCollection.pool.getConnection();

    try {
        const token = generateResetToken();
        const { v4: uuidv4 } = await import('uuid');
        const tokenId = uuidv4();

        // Token expires in 1 hour
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

        await connection.execute(
            `INSERT INTO password_reset_tokens (id, user_id, token, expires_at, created_at, used) 
       VALUES (?, ?, ?, ?, NOW(), FALSE)`,
            [tokenId, userId, token, expiresAt]
        );

        return { token, expiresAt };
    } finally {
        connection.release();
    }
}

/**
 * Validate a password reset token
 */
export async function validateResetToken(token, organizationId = 'superadmin') {
    await ensurePasswordResetTokensTable(organizationId);

    const usersCollection = await getUsersCollection(organizationId);
    const connection = await usersCollection.pool.getConnection();

    try {
        const [rows] = await connection.execute(
            `SELECT * FROM password_reset_tokens 
       WHERE token = ? AND used = FALSE AND expires_at > NOW()`,
            [token]
        );

        if (rows.length === 0) {
            return null;
        }

        return rows[0];
    } finally {
        connection.release();
    }
}

/**
 * Mark a reset token as used
 */
export async function markTokenAsUsed(token, organizationId = 'superadmin') {
    await ensurePasswordResetTokensTable(organizationId);

    const usersCollection = await getUsersCollection(organizationId);
    const connection = await usersCollection.pool.getConnection();

    try {
        await connection.execute(
            `UPDATE password_reset_tokens SET used = TRUE WHERE token = ?`,
            [token]
        );
    } finally {
        connection.release();
    }
}

/**
 * Clean up expired tokens (run periodically)
 */
export async function cleanupExpiredTokens(organizationId = 'superadmin') {
    await ensurePasswordResetTokensTable(organizationId);

    const usersCollection = await getUsersCollection(organizationId);
    const connection = await usersCollection.pool.getConnection();

    try {
        await connection.execute(
            `DELETE FROM password_reset_tokens WHERE expires_at < NOW()`
        );
    } finally {
        connection.release();
    }
}
