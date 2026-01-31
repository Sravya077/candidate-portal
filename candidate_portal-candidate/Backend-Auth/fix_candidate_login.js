
import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

async function fixCandidate() {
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

        console.log(`🔍 Checking data for ${email}...`);

        // 1. Get Candidate Login
        const [logins] = await conn.execute(
            'SELECT * FROM candidatelogin WHERE email = ?',
            [email]
        );

        if (logins.length === 0) {
            console.log('❌ CRITICAL: No record in candidatelogin!');
            return;
        }
        const login = logins[0];
        console.log(`✅ Found login record. candidate_id: ${login.candidate_id}`);

        // 2. Get Candidate Profile
        const [candidates] = await conn.execute(
            'SELECT * FROM candidates WHERE id = ?',
            [login.candidate_id]
        );

        if (candidates.length === 0) {
            console.log(`❌ CRITICAL: No profile found in candidates table for ID ${login.candidate_id}`);
        } else {
            const candidate = candidates[0];
            console.log(`✅ Found profile. is_registered: ${candidate.is_registered}`);

            // FORCE FIX: Set is_registered = 1
            if (!candidate.is_registered) {
                console.log('🛠️ Fixing is_registered to 1...');
                await conn.execute('UPDATE candidates SET is_registered = 1 WHERE id = ?', [candidate.id]);
                console.log('✅ is_registered set to 1.');
            }
        }

        // 3. FORCE PASSWORD RESET
        console.log('🔄 Re-hashing and setting password...');
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await conn.execute(
            'UPDATE candidatelogin SET password_hash = ? WHERE email = ?',
            [hashedPassword, email]
        );
        console.log('✅ Password updated to Sravya@0707');

        await conn.end();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

fixCandidate();
