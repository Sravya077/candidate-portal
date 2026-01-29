
import dotenv from 'dotenv';
dotenv.config();

import { connectDB, closeDB } from '../src/db/index.js';
import { getAllAdmins } from '../src/services/superadminService.js';

async function verify() {
    try {
        await connectDB();
        const admins = await getAllAdmins();
        console.log(`TOTAL ADMINS IN LIST: ${admins.length}`);
        admins.forEach((a, i) => {
            console.log(`${i + 1}. ${a.email} [${a.userType}]`);
        });
    } catch (error) {
        console.error(error);
    } finally {
        await closeDB();
    }
}

verify();
