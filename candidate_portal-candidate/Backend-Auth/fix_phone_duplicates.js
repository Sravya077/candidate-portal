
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
    database: 'superadmin',
};

async function fixPhoneDuplicates() {
    console.log('Starting Phone Duplicate Fix...');

    const connection = await mysql.createConnection({
        host: config.host,
        port: config.port,
        user: config.user,
        password: config.password,
        database: config.database
    });

    try {
        console.log(`Connected to database: ${config.database}`);

        // 1. Check if unique index exists
        const [indexes] = await connection.query("SHOW INDEX FROM candidates WHERE Key_name = 'unique_phone'");
        if (indexes.length > 0) {
            console.log("✅ 'unique_phone' index ALREADY EXISTS. No action needed.");
            return;
        }

        console.log("⚠️ 'unique_phone' index MISSING. Checking for duplicates...");

        // 2. Find duplicates
        // We want to group by phone_number (normalized? usually stored as is)
        // We ignore null/empty phone numbers
        const [duplicates] = await connection.query(`
            SELECT phone_number, COUNT(*) as count, GROUP_CONCAT(id) as ids
            FROM candidates 
            WHERE phone_number IS NOT NULL AND phone_number != ''
            GROUP BY phone_number 
            HAVING count > 1
        `);

        if (duplicates.length === 0) {
            console.log("✅ No duplicates found.");
        } else {
            console.log(`⚠️ Found ${duplicates.length} duplicate phone numbers. Cleaning up...`);

            for (const row of duplicates) {
                const phone = row.phone_number;
                const ids = row.ids.split(','); // string "id1,id2,id3"

                console.log(`Processing duplicate phone: ${phone} (IDs: ${ids.length})`);

                // Strategy: Keep the most recently updated/created record
                // We need to fetch details to decide or just order by ID if UUIDs/AutoInc
                // UUIDs aren't ordered. Let's fetch created_at for these IDs.

                // Construct query safely
                const placeholders = ids.map(() => '?').join(',');
                const [candidates] = await connection.query(
                    `SELECT id, created_at, updated_at, name FROM candidates WHERE id IN (${placeholders}) ORDER BY updated_at DESC, created_at DESC`,
                    ids
                );

                // Keep the first one (latest)
                const toKeep = candidates[0];
                const toDelete = candidates.slice(1);

                console.log(`   Keeping: ${toKeep.name} (${toKeep.id})`);

                for (const del of toDelete) {
                    console.log(`   Deleting: ${del.name} (${del.id})`);
                    await connection.query('DELETE FROM candidates WHERE id = ?', [del.id]);
                }
            }
            console.log("✅ Duplicates removed.");
        }

        // 3. Add Unique Constraint
        console.log("Adding 'unique_phone' index...");
        await connection.query("ALTER TABLE candidates ADD UNIQUE KEY unique_phone (phone_number)");
        console.log("✅ SUCCESS: Added 'unique_phone' constraint.");

    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        await connection.end();
    }
}

fixPhoneDuplicates();
