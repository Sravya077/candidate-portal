
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getUsersCollection,
    getRolesCollection,
    getUserRolesCollection,
    findOne,
    insertOne,
    updateOne
} from '../src/db/index.js';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const newAdmins = [
    {
        name: 'Ruksana',
        email: 'ruksana@validprofile.com',
        password: 'Ruksana@1',
        username: 'ruksana'
    },
    {
        name: 'Sravya',
        email: 'sravya@validprofile.com',
        password: 'Sravya@1',
        username: 'sravya'
    }
];

async function setupAdmins() {
    try {
        console.log('Connecting to database...');
        await connectDB();

        const usersCollection = await getUsersCollection('superadmin');
        const rolesCollection = await getRolesCollection('superadmin');
        const userRolesCollection = await getUserRolesCollection('superadmin');

        // Get SUPER_ADMIN role
        const superAdminRole = await findOne(rolesCollection, {
            name: 'SUPER_ADMIN'
        });

        if (!superAdminRole) {
            throw new Error('SUPER_ADMIN role not found.');
        }

        for (const admin of newAdmins) {
            console.log(`\nProcessing admin: ${admin.email}`);

            const passwordHash = await bcrypt.hash(admin.password, 10);

            let user = await findOne(usersCollection, { email: admin.email });

            if (user) {
                console.log(`User ${admin.email} already exists, updating password and type...`);
                await updateOne(usersCollection, { id: user.id }, {
                    password_hash: passwordHash,
                    user_type: 'SUPER_ADMIN',
                    updated_at: new Date()
                });
            } else {
                console.log(`Creating new user ${admin.email}...`);
                user = {
                    id: uuidv4(),
                    name: admin.name,
                    username: admin.username,
                    email: admin.email,
                    password_hash: passwordHash,
                    user_type: 'SUPER_ADMIN',
                    status: 'active',
                    token_version: 1,
                    created_at: new Date(),
                    updated_at: new Date()
                };
                await insertOne(usersCollection, user);
            }

            // Check role assignment
            const existingRole = await findOne(userRolesCollection, {
                user_id: user.id,
                role_id: superAdminRole.id
            });

            if (!existingRole) {
                console.log(`Assigning SUPER_ADMIN role to ${admin.email}...`);
                await insertOne(userRolesCollection, {
                    id: uuidv4(),
                    user_id: user.id,
                    role_id: superAdminRole.id,
                    assigned_at: new Date(),
                    created_at: new Date()
                });
            } else {
                console.log(`User ${admin.email} already has SUPER_ADMIN role.`);
            }
        }

        console.log('\n✅ Admin setup completed successfully!');

    } catch (error) {
        console.error('Error setting up admins:', error);
        throw error;
    } finally {
        await closeDB();
    }
}

setupAdmins()
    .then(() => {
        console.log('Setup script completed.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('Setup script failed:', error);
        process.exit(1);
    });
