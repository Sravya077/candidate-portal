
import { getDB } from '../db/mysql.js';
import { v4 as uuidv4 } from 'uuid';

async function testConstraint() {
    console.log("🧪 Starting Strict DB Constraint Test...");
    try {
        const pool = await getDB('superadmin');
        const connection = await pool.getConnection();

        const testPhone = '9999999999';
        const testEmail1 = 'test1_' + Date.now() + '@example.com';
        const testEmail2 = 'test2_' + Date.now() + '@example.com';

        try {
            // 1. Insert First User
            console.log(`\n1️⃣ Inserting User A with phone ${testPhone}...`);
            await connection.query(`
                INSERT INTO candidates (id, email, phone_number, name) 
                VALUES (?, ?, ?, ?)
            `, [uuidv4(), testEmail1, testPhone, 'User A']);
            console.log("✅ User A inserted successfully.");

            // 2. Insert Second User (Duplicate Phone)
            console.log(`\n2️⃣ Inserting User B with SAME phone ${testPhone}...`);
            await connection.query(`
                INSERT INTO candidates (id, email, phone_number, name) 
                VALUES (?, ?, ?, ?)
            `, [uuidv4(), testEmail2, testPhone, 'User B']);

            console.log("❌ FAILURE: User B was inserted! The constraint is NOT working.");

        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                console.log("✅ SUCCESS: User B blocked! Duplicate duplicate entry error caught.");
                console.log(`   Error message: ${error.message}`);
            } else {
                console.log("❓ UNEXPECTED ERROR:", error);
            }
        } finally {
            // Cleanup (delete by phone to be sure)
            console.log("\n🧹 Cleaning up test data...");
            await connection.query("DELETE FROM candidates WHERE phone_number = ?", [testPhone]);
            connection.release();
        }

    } catch (error) {
        console.error("❌ Fatal Error:", error);
    } finally {
        process.exit(0);
    }
}

testConstraint();
