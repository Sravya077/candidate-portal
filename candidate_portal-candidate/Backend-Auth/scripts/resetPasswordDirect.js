import dotenv from 'dotenv';
dotenv.config();

import { getUsersCollection } from '../src/db/index.js';
import { findOne, updateOne } from '../src/db/mysql.js';
import bcrypt from 'bcrypt';

async function resetPassword() {
    try {
        const email = 'ruksana@validprofile.com';
        const newPassword = 'Ruksana@123'; // You can change this to any password you want

        console.log(`Resetting password for ${email}...`);

        const usersCollection = await getUsersCollection('superadmin');
        const user = await findOne(usersCollection, { email });

        if (!user) {
            console.error('❌ User not found!');
            process.exit(1);
        }

        console.log(`✅ User found: ${user.name} (${user.email})`);

        // Hash the new password
        const passwordHash = await bcrypt.hash(newPassword, 10);

        // Update the password
        await updateOne(usersCollection, { id: user.id }, {
            password_hash: passwordHash,
            updated_at: new Date()
        });

        console.log('\n✅ Password reset successfully!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`Email:    ${email}`);
        console.log(`Password: ${newPassword}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        console.log('You can now log in at: http://localhost:8081');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting password:', error);
        process.exit(1);
    }
}

resetPassword();
