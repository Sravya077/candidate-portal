
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getRolesCollection,
    find
} from '../src/db/index.js';

async function inspectRoles() {
    try {
        await connectDB();
        const rolesCollection = await getRolesCollection('superadmin');
        const allRoles = await find(rolesCollection, {});

        console.log('\n--- ROLES IN SUPERADMIN TENANT ---');
        allRoles.forEach(r => {
            console.log(`ID: ${r.id}, Name: ${r.name}`);
        });
        console.log('----------------------------------\n');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await closeDB();
    }
}

inspectRoles();
