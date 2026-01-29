
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getUsersCollection,
    getRolesCollection,
    getUserRolesCollection,
    find
} from '../src/db/index.js';

async function deepAudit() {
    try {
        await connectDB();
        const tenant = 'superadmin';
        const usersCol = await getUsersCollection(tenant);
        const rolesCol = await getRolesCollection(tenant);
        const userRolesCol = await getUserRolesCollection(tenant);

        const users = await find(usersCol, {});
        const roles = await find(rolesCol, {});
        const userRoles = await find(userRolesCol, {});

        console.log(`\n=== Deep Audit for Tenant: ${tenant} ===`);

        console.log('\n--- ROLES ---');
        const roleMap = {};
        roles.forEach(r => {
            console.log(`ID: ${r.id}, Name: ${r.name}`);
            roleMap[r.id] = r.name;
        });

        console.log('\n--- USERS ---');
        const userMap = {};
        users.forEach(u => {
            console.log(`ID: ${u.id}, Email: ${u.email}, Type: ${u.user_type}, Status: ${u.status}`);
            userMap[u.id] = u.email;
        });

        console.log('\n--- ROLE ASSIGNMENTS (User-Role Links) ---');
        userRoles.forEach(ur => {
            const email = userMap[ur.user_id] || 'UNKNOWN USER';
            const roleName = roleMap[ur.role_id] || 'UNKNOWN ROLE';
            console.log(`User: ${email} (${ur.user_id}) -> Role: ${roleName} (${ur.role_id})`);
        });

        console.log('\n==========================================\n');

    } catch (error) {
        console.error('Audit failed:', error);
    } finally {
        await closeDB();
    }
}

deepAudit();
