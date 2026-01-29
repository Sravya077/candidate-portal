import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function checkSchema() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT || 3306,
        database: 'superadmin'
    });

    try {
        const [rows] = await connection.execute('DESCRIBE organizations');
        console.log('Organizations table schema:');
        console.table(rows);
    } catch (error) {
        console.error('Error describing table:', error.message);
    } finally {
        await connection.end();
    }
}

checkSchema();
