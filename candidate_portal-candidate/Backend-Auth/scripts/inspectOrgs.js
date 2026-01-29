
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getOrganizationsCollection,
    find
} from '../src/db/index.js';

async function inspectOrgs() {
    try {
        await connectDB();
        const organizationsCollection = await getOrganizationsCollection();
        const allOrgs = await find(organizationsCollection, {});

        console.log('\n--- ORGANIZATIONS ---');
        allOrgs.forEach(o => {
            console.log(`ID: ${o.organizationId}, Name: ${o.name}, Active: ${o.is_active}, Status: ${o.status}`);
        });
        console.log('---------------------\n');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await closeDB();
    }
}

inspectOrgs();
