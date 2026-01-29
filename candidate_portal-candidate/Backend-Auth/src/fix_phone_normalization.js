
import { getDB } from './db/mysql.js';

async function fixPhoneNormalization() {
    console.log("🧹 Starting Phone Normalization & Cleanup...");
    try {
        const pool = await getDB('superadmin');
        const connection = await pool.getConnection();

        // 1. Fetch all candidates
        const [candidates] = await connection.query(`
            SELECT id, phone_number, name, email, created_at 
            FROM candidates 
            WHERE phone_number IS NOT NULL AND phone_number != ''
        `);

        console.log(`Processing ${candidates.length} candidates...`);

        const processedNumbers = new Set();
        let updatedCount = 0;
        let deletedCount = 0;

        for (const candidate of candidates) {
            const originalPhone = candidate.phone_number;

            // Normalize: remove non-digits, take last 10
            let cleanPhone = originalPhone.replace(/\D/g, '');
            if (cleanPhone.length > 10) {
                cleanPhone = cleanPhone.slice(-10);
            }

            // Skip invalid lengths (e.g. 123) - though we might want to null them?
            if (cleanPhone.length !== 10) {
                console.log(`⚠️ Skipping invalid phone length: ${originalPhone} -> ${cleanPhone} (ID: ${candidate.id})`);
                continue;
            }

            // Check if we've already "claimed" this number in this run (handling duplicates in JS side)
            // But we also need to check DB state because we process sequentially

            // Check if this normalized number is ALREADY in the DB under a DIFFERENT ID
            // We can't trust our `processedNumbers` set fully because we might be updating THIS record to a number that ANOTHER record already has in the DB

            // Try to Update
            if (cleanPhone === originalPhone) {
                // Already clean
                processedNumbers.add(cleanPhone);
            } else {
                console.log(`🔧 Normalizing: ${originalPhone} -> ${cleanPhone} (User: ${candidate.name})`);

                try {
                    await connection.query('UPDATE candidates SET phone_number = ? WHERE id = ?', [cleanPhone, candidate.id]);
                    updatedCount++;
                    processedNumbers.add(cleanPhone);
                } catch (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        console.log(`❌ Duplicate detected during normalization! Deleting duplicate record.`);
                        console.log(`   Deleting User: ${candidate.name} (${candidate.email}) - ID: ${candidate.id}`);

                        // Delete this record because another record already has this normalized number
                        // (and presumably we prefer the one that's already there or was processed first)
                        // Note: If we wanted to merge, it would be complex. Deletion is safer for "cleanup".
                        await connection.query('DELETE FROM candidates WHERE id = ?', [candidate.id]);
                        deletedCount++;
                    } else {
                        console.error('Error updating candidate:', err);
                    }
                }
            }
        }

        console.log(`\n✅ Done!`);
        console.log(`   Updated: ${updatedCount}`);
        console.log(`   Deleted (Duplicates): ${deletedCount}`);

        connection.release();
    } catch (error) {
        console.error("❌ Fatal Error:", error);
    } finally {
        process.exit(0);
    }
}

fixPhoneNormalization();
