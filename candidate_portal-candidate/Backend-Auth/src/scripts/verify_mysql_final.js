
import { getDB } from '../db/mysql.js';

async function verifyMysqlFinal() {
    console.log("🛡️ Verifying MySQL Database State...");
    try {
        const pool = await getDB('superadmin');
        const connection = await pool.getConnection();

        // 1. Check for Non-10-Digit Numbers
        console.log("\n1️⃣ Checking for Invalid Phone Formats...");
        const [invalidPhones] = await connection.query(`
            SELECT id, phone_number FROM candidates 
            WHERE phone_number IS NOT NULL 
            AND phone_number != ''
            AND phone_number NOT REGEXP '^[0-9]{10}$'
        `);

        if (invalidPhones.length === 0) {
            console.log("✅ All phone numbers are strict 10-digit numbers.");
        } else {
            console.log(`❌ Found ${invalidPhones.length} invalid phone numbers (should be 0):`);
            console.table(invalidPhones);
        }

        // 2. Check for Duplicates
        console.log("\n2️⃣ Checking for Duplicate Phone Numbers...");
        const [duplicates] = await connection.query(`
            SELECT phone_number, COUNT(*) as count 
            FROM candidates 
            WHERE phone_number IS NOT NULL AND phone_number != ''
            GROUP BY phone_number 
            HAVING count > 1
        `);

        if (duplicates.length === 0) {
            console.log("✅ No duplicate phone numbers found.");
        } else {
            console.log(`❌ Found ${duplicates.length} sets of duplicates:`);
            console.table(duplicates);
        }

        // 3. Sample Data
        console.log("\n3️⃣ Sample Data (First 5):");
        const [sample] = await connection.query(`
            SELECT name, email, phone_number FROM candidates 
            WHERE phone_number IS NOT NULL 
            LIMIT 5
        `);
        console.table(sample);

        connection.release();
    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        process.exit(0);
    }
}

verifyMysqlFinal();
