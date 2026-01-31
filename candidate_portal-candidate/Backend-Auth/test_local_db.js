
import mysql from 'mysql2/promise';

async function testLocal() {
    console.log('Testing Localhost Connection...');
    try {
        const conn = await mysql.createConnection({
            host: 'localhost',
            port: 3306,
            user: 'root',
            password: 'admin',
            connectTimeout: 5000
        });
        console.log('✅ Localhost Connection Successful!');
        await conn.end();
        process.exit(0);
    } catch (err) {
        console.error('❌ Localhost Connection Failed:', err.message);
        process.exit(1);
    }
}

testLocal();
