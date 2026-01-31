
import mysql from 'mysql2/promise';

const passwords = ['admin', 'root', 'password', '123456', '1234', 'admin123', 'Root@1234', ''];

async function testPasswords() {
    console.log('🔑 Testing common passwords for root...');

    for (const pass of passwords) {
        try {
            const conn = await mysql.createConnection({
                host: 'localhost',
                port: 3306,
                user: 'root',
                password: pass,
                connectTimeout: 2000
            });
            console.log(`\n✅ SUCCESS! Password found: "${pass}"`);
            await conn.end();
            process.exit(0);
        } catch (err) {
            process.stdout.write('.'); // Progress indicator
        }
    }

    console.log('\n❌ All common passwords failed.');
    process.exit(1);
}

testPasswords();
