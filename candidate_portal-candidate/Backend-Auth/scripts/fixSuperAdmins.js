
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getUsersCollection,
    getRolesCollection,
    getUserRolesCollection,
    find,
    findOne,
    insertOne,
    updateOne
} from '../src/db/index.js';
import { v4 as uuidv4 } from 'uuid';

async function fixSuperAdmins() {
    try {
        await connectDB();
        const tenant = 'superadmin';
        const usersCol = await getUsersCollection(tenant);
        const rolesCol = await getRolesCollection(tenant);
        const userRolesCol = await getUserRolesCollection(tenant);

        // Get SUPER_ADMIN role
        const superAdminRole = await findOne(rolesCol, { name: 'SUPER_ADMIN' });
        if (!superAdminRole) {
            console.log('SUPER_ADMIN role not found in database.');
            return;
        }

        // Find all potential superadmin users
        const allUsers = await find(usersCol, {});
        const superAdmins = allUsers.filter(u =>
            u.user_type === 'SUPER_ADMIN' ||
            u.user_type === 'SUPERADMIN_USER' ||
            u.email === 'ruksana@validprofile.com' ||
            u.email === 'sravya@validprofile.com' ||
            u.email === 'ruksanakanduru@gmail.com'
        );

        console.log(`Found ${superAdmins.length} potential superadmins to verify.`);

        for (const u of superAdmins) {
            console.log(`\nVerifying user: ${u.email} (Type: ${u.user_type})`);

            // 1. Ensure user_type is consistent
            if (u.user_type !== 'SUPERADMIN_USER') {
                console.log(`Updating user_type to SUPERADMIN_USER for ${u.email}`);
                await updateOne(usersCol, { id: u.id }, { user_type: 'SUPERADMIN_USER' });
            }

            // 2. Ensure role link exists
            const existingLink = await findOne(userRolesCol, {
                user_id: u.id,
                role_id: superAdminRole.id
            });

            if (!existingLink) {
                console.log(`Creating missing role link for ${u.email} to SUPER_ADMIN role.`);
                await insertOne(userRolesCol, {
                    id: uuidv4(),
                    user_id: u.id,
                    role_id: superAdminRole.id,
                    assigned_at: new Date(),
                    created_at: new Date()
                });
            } else {
                console.log(`Role link already exists for ${u.email}.`);
            }
        }

        console.log('\n✅ All superadmin accounts have been verified and fixed.');

    } catch (error) {
        console.error('Fix failed:', error);
    } finally {
        await closeDB();
    }
}

fixSuperAdmins();
