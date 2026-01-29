import mysql from 'mysql2/promise';

const config = {
    host: '35.188.115.142',
    user: 'bharath',
    password: 'Root@1234',
    port: 3306,
    connectionLimit: 10
};

async function testConnection() {
    console.log('Testing connection to:', config.host);
    try {
        const connection = await mysql.createConnection({
            host: config.host,
            user: config.user,
            password: config.password,
            port: config.port
        });
        console.log('✅ Successfully connected to MySQL!');
        await connection.end();
    } catch (error) {
        console.error('❌ Connection failed:', error);
        if (error.code === 'ETIMEDOUT') {
            console.error('Check your firewall or IP whitelist.');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('Access denied. Check username/password or IP permissions.');
        }
    }
}

testConnection();
