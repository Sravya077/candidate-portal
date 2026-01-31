
import mysql from 'mysql2/promise';

async function checkUser() {
    try {
        const conn = await mysql.createConnection({
            host: 'localhost',
            port: 3306,
            user: 'root',
            password: 'Root@1234',
            database: 'validptest' // Assuming this is the DB name from .env
        });

        console.log('Connected to validptest. Searching for user...');

        // Check candidates table
        const [rows] = await conn.execute(
            'SELECT * FROM candidates WHERE email = ?',
            ['sravya@validprofile.com']
        );

        if (rows.length > 0) {
            console.log('✅ User FOUND in candidates table:');
            console.log(rows[0]);
        } else {
            console.log('❌ User NOT FOUND in candidates table.');
        }

        await conn.end();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

checkUser();
