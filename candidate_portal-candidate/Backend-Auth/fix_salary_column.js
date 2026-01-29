
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file
dotenv.config({ path: path.join(__dirname, '.env') });

const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? 'root',
    database: 'superadmin', // Default to superadmin to find tenants/orgs or just use base connection
};

async function fixSalaryColumn() {
    console.log('Starting DB fix for salary column...');

    // 1. Connect to MySQL server (no specific DB first to query schemas)
    const connection = await mysql.createConnection({
        host: config.host,
        port: config.port,
        user: config.user,
        password: config.password,
    });

    try {
        // 2. Find all databases that might have verification_experience table
        // We look for superadmin or tenant dbs.
        // For simplicity, we'll check the 'superadmin' database as that's the main one used.
        const databases = ['superadmin'];

        // Also check for any databases starting with 'validpro' or similar if organization names vary,
        // but based on code 'superadmin' is the main one for verification tables usually?
        // Let's stick to 'superadmin' as per mysql.js logic:
        // "if (organizationId === 'superadmin') { createTable... }"

        for (const dbName of databases) {
            console.log(`Checking database: ${dbName}`);

            try {
                await connection.query(`USE \`${dbName}\``);

                // Check if table exists
                const [tables] = await connection.query(`SHOW TABLES LIKE 'verification_experience'`);
                if (tables.length === 0) {
                    console.log(`Table verification_experience not found in ${dbName}, skipping.`);
                    continue;
                }

                // Check if column exists
                const [columns] = await connection.query(`SHOW COLUMNS FROM verification_experience LIKE 'salary'`);
                if (columns.length === 0) {
                    console.log(`Adding missing 'salary' column to ${dbName}.verification_experience...`);
                    await connection.query(`ALTER TABLE verification_experience ADD COLUMN salary VARCHAR(50)`);
                    console.log(`✅ Successfully added 'salary' column to ${dbName}.verification_experience`);
                } else {
                    console.log(`Column 'salary' already exists in ${dbName}.verification_experience`);
                }

            } catch (err) {
                console.error(`Error processing database ${dbName}:`, err.message);
            }
        }
    } catch (err) {
        console.error('Fatal error:', err);
    } finally {
        await connection.end();
        console.log('Done.');
    }
}

fixSalaryColumn();
