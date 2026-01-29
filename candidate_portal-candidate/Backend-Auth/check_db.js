const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkConstraint() {
    try {
        const connection = await mysql.createConnection({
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
            console.log(JSON.stringify(rows[0], null, 2));
        } else {
            console.log('❌ FAILURE: unique_phone index does NOT exist.');

            // Check for duplicates
            const [duplicates] = await connection.execute(`
        SELECT phone_number, COUNT(*) as count 
        FROM candidates 
        GROUP BY phone_number 
        HAVING count > 1
      `);

            if (duplicates.length > 0) {
                console.log('⚠️ FOUND EXISTING DUPLICATES (This prevents adding the unique constraint):');
                console.table(duplicates);
            } else {
                console.log('ℹ️ No duplicates found. You should be able to add the constraint.');
            }
        }

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkConstraint();
