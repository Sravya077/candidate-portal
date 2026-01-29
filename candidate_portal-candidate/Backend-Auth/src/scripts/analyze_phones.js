
import { getDB } from '../db/mysql.js';

async function analyzePhoneFormats() {
    console.log("🔍 Analyzing Phone Number Formats...");
    try {
        const pool = await getDB('superadmin');
        const connection = await pool.getConnection();

        const [rows] = await connection.query(`
            SELECT phone_number, COUNT(*) as count 
            FROM candidates 
            WHERE phone_number IS NOT NULL AND phone_number != ''
            GROUP BY phone_number
        `);

        console.log(`Found ${rows.length} unique phone number entries.`);

        const formats = {
            plus91: 0,
            tenDigits: 0,
            other: 0
        };

        rows.forEach(row => {
            const p = row.phone_number;
            if (p.startsWith('+91')) {
                formats.plus91++;
                console.log(`Example (+91): ${p}`);
            } else if (/^\d{10}$/.test(p)) {
                formats.tenDigits++;
            } else {
                formats.other++;
                console.log(`Example (Other): ${p}`);
            }
        });

        console.log("\n📊 Statistics:");
        console.table(formats);

        connection.release();
    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        process.exit(0);
    }
}

analyzePhoneFormats();
