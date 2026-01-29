import mysql from 'mysql2/promise';

async function testConnection() {
    console.log('Testing connection with EMPTY password...');
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            port: 3306
        });
        console.log('SUCCESS: Connected with empty password!');
        await connection.end();
    } catch (error) {
        console.log(`FAILED with empty password: ${error.message}`);
    }
}

testConnection();
