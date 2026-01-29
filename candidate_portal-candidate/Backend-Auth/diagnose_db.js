
import { connectDB } from './src/db/index.js';
import fs from 'fs';

async function diagnose() {
    let log = "";
    try {
        const pool = await connectDB();
        const [rows] = await pool.execute("DESCRIBE superadmin.verification_education");
        log += "SCHEMA FOR superadmin.verification_education:\n";
        rows.forEach(r => {
            log += `COLUMN: ${r.Field}, TYPE: ${r.Type}, NULL: ${r.Null}, KEY: ${r.Key}\n`;
        });

        const [dbs] = await pool.execute("SHOW DATABASES");
        log += "\nDATABASES:\n";
        dbs.forEach(d => log += Object.values(d)[0] + "\n");

        fs.writeFileSync('diag_result.txt', log);
        process.exit(0);
    } catch (error) {
        fs.writeFileSync('diag_result.txt', "ERROR: " + error.message + "\n" + error.stack);
        process.exit(1);
    }
}

diagnose();
