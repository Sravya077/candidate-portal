
import { connectDB } from './src/db/index.js';

async function checkOTPs() {
    try {
        const pool = await connectDB();
        const [rows] = await pool.execute("SELECT phone_number, email, otp, otp_expires_at, created_at FROM superadmin.candidates WHERE otp IS NOT NULL ORDER BY created_at DESC LIMIT 5");
        let log = "Recent OTPs in database:\n";
        rows.forEach(r => {
            log += `Phone: ${r.phone_number}, Email: ${r.email}, OTP: ${r.otp}, Expires: ${r.otp_expires_at}, Created: ${r.created_at}\n`;
        });
        const fs = await import('fs');
        fs.writeFileSync('otp_result.txt', log);
        console.log("Results written to otp_result.txt");
        process.exit(0);
    } catch (error) {
        console.error("Failed to check OTPs:", error);
        process.exit(1);
    }
}

checkOTPs();
