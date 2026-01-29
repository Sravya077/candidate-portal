const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.log('DB Config:', {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    db: process.env.DB_NAME
});

async function checkConstraint() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME || 'superadmin'
        });

        console.log('Connected to database.');

        const [rows] = await connection.execute(`
      SHOW INDEX FROM candidates WHERE Key_name = 'unique_phone';
    `);

        if (rows.length > 0) {
            console.log('✅ SUCCESS: unique_phone index exists!');
        } else {
            console.log('❌ FAILURE: unique_phone index does NOT exist.');

            const [duplicates] = await connection.execute(`
        SELECT phone_number, COUNT(*) as count 
        FROM candidates 
        GROUP BY phone_number 
        HAVING count > 1
      `);

            if (duplicates.length > 0) {
                console.log('⚠️ FOUND EXISTING DUPLICATES:', JSON.stringify(duplicates, null, 2));
            } else {
                console.log('ℹ️ No duplicates found. You can try running migration manually.');
            }
        }

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

checkConstraint();
