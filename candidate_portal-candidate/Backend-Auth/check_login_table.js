
import mysql from 'mysql2/promise';

async function checkLogin() {
    try {
        const conn = await mysql.createConnection({
            host: 'localhost',
            port: 3306,
            user: 'root',
            password: 'Root@1234',
            database: 'validptest'
        });

        console.log('Connected. Checking tables...');
        const [tables] = await conn.query('SHOW TABLES');
        const tableNames = tables.map(t => Object.values(t)[0]);
        console.log('Tables:', tableNames);

        if (tableNames.includes('candidatelogin')) {
            console.log('✅ table "candidatelogin" exists.');
            const [rows] = await conn.execute('SELECT * FROM candidatelogin WHERE email = ?', ['sravya@validprofile.com']);
            if (rows.length > 0) {
                console.log('✅ User FOUND in candidatelogin:', rows[0]);
            } else {
                console.log('❌ User NOT FOUND in candidatelogin.');
            }
        } else {
            console.log('❌ table "candidatelogin" DOES NOT EXIST.');
        }

        await conn.end();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

checkLogin();
