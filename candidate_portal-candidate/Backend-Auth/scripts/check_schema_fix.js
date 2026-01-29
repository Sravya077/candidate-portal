import { connectDB, getDB, closeDB } from '../src/db/mysql.js';

async function checkSchema() {
    try {
        const pool = await getDB('superadmin');
        const connection = await pool.getConnection();
        const [rows] = await connection.execute("SHOW COLUMNS FROM candidate_enrollments LIKE 'progress'");
        if (rows.length > 0) {
            console.log("✅ SUCCESS: 'progress' column exists in candidate_enrollments table.");
            console.log("Column details:", rows[0]);
        } else {
            console.log("❌ FAILURE: 'progress' column does NOT exist.");
        }
        connection.release();
    } catch (err) {
        console.error("Error checking schema:", err);
    } finally {
        await closeDB();
        process.exit(0);
    }
}

checkSchema();
