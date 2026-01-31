
import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

async function checkSuperAdminDB() {
    // We suspect the app is using the DB named 'superadmin', NOT 'validptest'
    const dbName = 'superadmin';
    const email = 'sravya@validprofile.com';
    const newPassword = 'Sravya@0707';

    try {
        const conn = await mysql.createConnection({
            host: 'localhost',
            port: 3306,
            user: 'root',
            password: 'Root@1234',
            database: dbName
        });

        console.log(`\n🔌 Connected to database: '${dbName}'`);

        // Check tables
        const [tables] = await conn.query('SHOW TABLES');
        const tableNames = tables.map(t => Object.values(t)[0]);

        if (!tableNames.includes('candidatelogin')) {
            console.log('❌ table candidatelogin NOT FOUND in ' + dbName);
            return;
        }

        // Check User existence
        const [logins] = await conn.execute('SELECT * FROM candidatelogin WHERE email = ?', [email]);

        if (logins.length > 0) {
            console.log('✅ Found user in ' + dbName + '!');
            console.log(logins[0]);

            // FIX IT HERE TOO
            console.log('🔄 Updating password in ' + dbName + '...');
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            await conn.execute(
                'UPDATE candidatelogin SET password_hash = ? WHERE email = ?',
                [hashedPassword, email]
            );
            console.log('✅ Password FIXED in ' + dbName);

            // Verify profile is_registered
            const [candidates] = await conn.execute('SELECT * FROM candidates WHERE id = ?', [logins[0].candidate_id]);
            if (candidates.length > 0) {
                if (!candidates[0].is_registered) {
                    await conn.execute('UPDATE candidates SET is_registered = 1 WHERE id = ?', [candidates[0].id]);
                    console.log('✅ Forced is_registered = 1 in ' + dbName);
                } else {
                    console.log('✅ Candidate is already registered in ' + dbName);
                }
            }

        } else {
            console.log('❌ User NOT found in ' + dbName);
        }

        await conn.end();

    } catch (err) {
        if (err.code === 'ER_BAD_DB_ERROR') {
            console.log(`❌ Database '${dbName}' does not exist.`);
        } else {
            console.error('Error:', err.message);
        }
    }
}

checkSuperAdminDB();
