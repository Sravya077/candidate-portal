import { getDB } from '../db/index.js';

async function clearEnrollments() {
    try {
        console.log('Connecting to database...');
        const pool = await getDB('superadmin'); // Enrollments are in superadmin db
        const connection = await pool.getConnection();

        console.log('Clearing candidate_enrollments table...');
        // We use DELETE without WHERE to clear all. 
        // In a real production scenario, we might want to be more specific, 
        // but here we want a hard reset for the user.
        await connection.execute('DELETE FROM candidate_enrollments');

        console.log('✅ Successfully cleared all enrollments.');
        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error clearing enrollments:', error);
        process.exit(1);
    }
}

clearEnrollments();
