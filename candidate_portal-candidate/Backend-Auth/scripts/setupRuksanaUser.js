import dotenv from 'dotenv';
dotenv.config();

import {
    getUsersCollection,
    getRolesCollection,
    getUserRolesCollection
} from '../src/db/index.js';
import { findOne, updateOne, insertOne } from '../src/db/mysql.js';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

async function setupRuksanaUser() {
    try {
        console.log('Setting up Ruksana user...');

        const usersCollection = await getUsersCollection('superadmin');
        const rolesCollection = await getRolesCollection('superadmin');
        const userRolesCollection = await getUserRolesCollection('superadmin');

        // Check if user exists
        const existingUser = await findOne(usersCollection, {
            email: 'ruksana@validprofile.com'
        });

        // Hash the password
        const passwordHash = await bcrypt.hash('Ruksana@1', 10);

        if (existingUser) {
            console.log('User exists, updating password...');
            await updateOne(usersCollection,
                { email: 'ruksana@validprofile.com' },
                {
                    password_hash: passwordHash,
                    status: 'active',
                    user_type: 'SUPERADMIN_USER',
                    updated_at: new Date()
                }
            );
            console.log('✅ Password updated for ruksana@validprofile.com');
        } else {
            console.log('Creating new user...');

            // Get SUPER_ADMIN role
            const superAdminRole = await findOne(rolesCollection, {
                name: 'SUPER_ADMIN'
            });

            if (!superAdminRole) {
                throw new Error('SUPER_ADMIN role not found');
            }

            // Create user
            const userId = uuidv4();
            const user = {
                id: userId,
                name: 'Ruksana',
                username: 'ruksana',
                email: 'ruksana@validprofile.com',
                password_hash: passwordHash,
                user_type: 'SUPERADMIN_USER',
                status: 'active',
                token_version: 1,
                created_at: new Date(),
                updated_at: new Date()
            };

            await insertOne(usersCollection, user);

            // Assign SUPER_ADMIN role
            await insertOne(userRolesCollection, {
                id: uuidv4(),
                user_id: userId,
                role_id: superAdminRole.id,
                assigned_at: new Date(),
                created_at: new Date()
            });

            console.log('✅ User created successfully');
        }

        console.log('\n📋 Login Credentials:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Email:    ruksana@validprofile.com');
        console.log('Password: Ruksana@1');
        console.log('Role:     SUPERADMIN');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

setupRuksanaUser();
