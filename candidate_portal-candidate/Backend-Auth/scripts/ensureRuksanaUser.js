/**
 * Seed script to ensure ruksanakanduru@gmail.com exists and has a known password
 * Run with: node scripts/ensureRuksanaUser.js
 */
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getUsersCollection,
    getRolesCollection,
    getUserRolesCollection,
    findOne,
    insertOne,
    updateOne
} from '../src/db/index.js';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const TARGET_EMAIL = 'ruksanakanduru@gmail.com';
const TARGET_PASSWORD = 'SuperAdmin@123';
const TARGET_NAME = 'Ruksana Kanduru';

async function ensureUser() {
    try {
        console.log('Connecting to database...');
        await connectDB();

        // For superadmin, we use the 'superadmin' database
        const usersCollection = await getUsersCollection('superadmin');
        const rolesCollection = await getRolesCollection('superadmin');
        const userRolesCollection = await getUserRolesCollection('superadmin');

        // Check if user already exists
        const existingUser = await findOne(usersCollection, {
            email: TARGET_EMAIL
        });

        const passwordHash = await bcrypt.hash(TARGET_PASSWORD, 10);

        if (existingUser) {
            console.log(`User ${TARGET_EMAIL} already exists. Updating password...`);
            // Update password
            await updateOne(usersCollection, { email: TARGET_EMAIL }, {
                password_hash: passwordHash,
                updated_at: new Date()
            });
            console.log('✅ Password updated to: ' + TARGET_PASSWORD);
            return;
        }

        console.log(`User ${TARGET_EMAIL} not found. Creating...`);

        // Get SUPER_ADMIN role
        const superAdminRole = await findOne(rolesCollection, {
            name: 'SUPER_ADMIN'
        });

        if (!superAdminRole) {
            throw new Error('SUPER_ADMIN role not found. Please run seedSuperAdmin.js first.');
        }

        // Create user
        const user = {
            id: uuidv4(),
            name: TARGET_NAME,
            username: 'ruksana',
            email: TARGET_EMAIL,
            password_hash: passwordHash,
            user_type: 'SUPER_ADMIN',
            status: 'active',
            token_version: 1,
            created_at: new Date(),
            updated_at: new Date()
        };

        await insertOne(usersCollection, user);

        // Assign SUPER_ADMIN role
        await insertOne(userRolesCollection, {
            id: uuidv4(),
            user_id: user.id,
            role_id: superAdminRole.id,
            assigned_at: new Date(),
            created_at: new Date()
        });

        console.log('\n✅ User created successfully!');
        console.log('\n📋 Login Credentials:');
        console.log(`Email:    ${TARGET_EMAIL}`);
        console.log(`Password: ${TARGET_PASSWORD}`);

    } catch (error) {
        console.error('Error ensuring user:', error);
        throw error;
    } finally {
        await closeDB();
    }
}

ensureUser()
    .then(() => {
        console.log('Script completed.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('Script failed:', error);
        process.exit(1);
    });
