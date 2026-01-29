
import { connectDB } from './src/db/index.js';
import fs from 'fs';

async function diagnose() {
    let log = "";
    try {
        const pool = await connectDB();

        const tablesToCheck = ['jobs', 'job_candidates', 'candidates'];
        for (const table of tablesToCheck) {
            try {
                const [rows] = await pool.execute(`DESCRIBE superadmin.${table}`);
                log += `\nSCHEMA FOR superadmin.${table}:\n`;
                rows.forEach(r => {
                    log += `COLUMN: ${r.Field}, TYPE: ${r.Type}, NULL: ${r.Null}, KEY: ${r.Key}\n`;
                });
            } catch (e) {
                log += `\nTABLE superadmin.${table} NOT FOUND or error: ${e.message}\n`;
            }
        }

        fs.writeFileSync('diag_jobs.txt', log);
        process.exit(0);
    } catch (error) {
        fs.writeFileSync('diag_jobs.txt', "ERROR: " + error.message + "\n" + error.stack);
        process.exit(1);
    }
}

diagnose();
