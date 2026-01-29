
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getUsersCollection,
    find
} from '../src/db/index.js';

async function inspectUsers() {
    try {
        await connectDB();
        const usersCollection = await getUsersCollection('superadmin');
        const allUsers = await find(usersCollection, {});

        console.log('\n--- ALL USERS IN SUPERADMIN TENANT ---');
        console.log(`Total count in DB: ${allUsers.length}`);
        allUsers.forEach((u, i) => {
            console.log(`${i + 1}. Name: ${u.name}, Email: ${u.email}, Type: ${u.user_type}, Status: ${u.status}`);
        });
        console.log('--------------------------------------\n');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await closeDB();
    }
}

inspectUsers();
