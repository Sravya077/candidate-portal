import mysql from 'mysql2/promise';

const passwords = [
    'Ruksar@1', // Current .env
    'root',     // Default
    '',         // Empty
    'admin',
    'password',
    '123456',
    'Admin@123',
    'Ruksar@123',
    'Ruksar123'
];

async function testConnection() {
    console.log('Testing DB connections...');

    for (const password of passwords) {
        console.log(`Trying password: '${password}'`);
        try {
            const connection = await mysql.createConnection({
                host: 'localhost',
                user: 'root',
                password: password,
                port: 3306
            });
            console.log(`\nSUCCESS! Password is: '${password}'\n`);
            await connection.end();
            process.exit(0);
        } catch (error) {
            console.log(`Failed: ${error.code} - ${error.message}`);
        }
    }

    console.log('\nAll attempts failed.');
}

testConnection();
