
import mysql from 'mysql2/promise';

async function listDbs() {
    try {
        const conn = await mysql.createConnection({
            host: 'localhost',
            port: 3306,
            user: 'root',
            password: 'Root@1234',
        });
        const [rows] = await conn.query('SHOW DATABASES');
        console.log('Available Databases:');
        console.table(rows);
        await conn.end();
    } catch (err) {
        console.error('Error listing DBs:', err.message);
    }
}

listDbs();
