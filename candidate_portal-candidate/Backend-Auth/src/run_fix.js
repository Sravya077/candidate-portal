import { getDB } from './db/mysql.js';

async function fixDuplicates() {
    console.log("Starting fix using internal DB module...");
    try {
        const pool = await getDB('superadmin');
        const connection = await pool.getConnection();

        try {
            console.log("Checking for duplicates...");

            // 2. Find duplicates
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
                    const ids = row.ids.split(',');
                    console.log(`Processing duplicate phone: ${row.phone_number}`);

                    // Fetch details to keep latest
                    const placeholders = ids.map(() => '?').join(',');
                    const [candidates] = await connection.query(
                        `SELECT id, created_at, name FROM candidates WHERE id IN (${placeholders}) ORDER BY created_at DESC`,
                        ids
                    );

                    const toKeep = candidates[0];
                    const toDelete = candidates.slice(1);

                    console.log(`   Keeping: ${toKeep.name} (${toKeep.id})`);

                    for (const del of toDelete) {
                        await connection.query('DELETE FROM candidates WHERE id = ?', [del.id]);
                        console.log(`   Deleted: ${del.id}`);
                    }
                }
            }

            // 3. Add Unique Constraint
            console.log("Adding 'unique_phone' index...");
            // Use ignore or check if exists logic (mysql.js has it, but we force it here)
            // If it fails with "Duplicate key", we know we missed something, but we just cleaned them.
            try {
                await connection.query("ALTER TABLE candidates ADD UNIQUE KEY unique_phone (phone_number)");
                console.log("✅ SUCCESS: Added 'unique_phone' constraint.");
            } catch (alterErr) {
                if (alterErr.code === 'ER_DUP_KEYNAME') {
                    console.log("✅ Index already exists.");
                } else {
                    throw alterErr;
                }
            }

        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        process.exit(0);
    }
}

fixDuplicates();
