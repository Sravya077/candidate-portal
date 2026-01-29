
import dotenv from 'dotenv';
dotenv.config();

import {
    connectDB,
    closeDB
} from '../src/db/index.js';
import { getDashboardStats } from '../src/services/superadminService.js';

async function verifyStats() {
    try {
        await connectDB();
        const stats = await getDashboardStats();

        console.log('--- Dashboard Stats ---');
        console.log(`Total Users: ${stats.totalUsers}`);
        console.log(`Active Admins (B2B): ${stats.activeAdmins}`);
        console.log('-----------------------');

        if (stats.totalUsers >= 3) {
            console.log('✅ Success: Total users count is correct.');
        } else {
            console.log('❌ Failure: Total users count is still low.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await closeDB();
    }
}

verifyStats();
