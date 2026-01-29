
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB,
    getUsersCollection,
    find
} from '../src/db/index.js';

async function check() {
    try {
        await connectDB();
        const col = await getUsersCollection('superadmin');
        const users = await find(col, {});
        console.log('--- USER TYPES IN SUPERADMIN DB ---');
        users.forEach(u => {
            console.log(`${u.email}: ${u.user_type}`);
        });
    } catch (error) {
        console.error(error);
    } finally {
        await closeDB();
    }
}

check();
