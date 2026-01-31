
import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

async function resetPassword() {
    const email = 'sravya@validprofile.com';
    const newPassword = 'Sravya@0707';

    try {
        const conn = await mysql.createConnection({
            host: 'localhost',
            port: 3306,
            user: 'root',
            password: 'Root@1234',
            database: 'validptest'
        });

        console.log(`Hashing password for ${email}...`);
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const [result] = await conn.execute(
            'UPDATE candidatelogin SET password_hash = ? WHERE email = ?',
            [hashedPassword, email]
        );

        if (result.changedRows > 0) {
            console.log('✅ Password successfully updated!');
        } else {
            console.log('⚠️ No rows updated. User might not exist or password was same.');
        }

        await conn.end();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

resetPassword();
