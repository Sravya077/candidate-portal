
import { getDB, closeDB } from '../src/db/mysql.js';
import * as enrollmentService from '../src/services/enrollmentService.js';

async function testApi() {
    try {
        const pool = await getDB('superadmin');
        const connection = await pool.getConnection();

        // 1. Find an active enrollment
        const [enrollments] = await connection.execute("SELECT * FROM candidate_enrollments LIMIT 1");

        if (enrollments.length === 0) {
            console.log("⚠️ No enrollments found to test with.");
            connection.release();
            return;
        }

        const enrollment = enrollments[0];
        console.log(`Found enrollment: ${enrollment.id} for candidate ${enrollment.candidate_id}`);

        console.log(`Updating progress for ${enrollment.id} to 45%...`);
        const result = await enrollmentService.updateEnrollmentProgress(enrollment.candidate_id, enrollment.id, 45);

        console.log("Update result:", result);

        // 3. Verify in DB
        const [check] = await connection.execute("SELECT progress FROM candidate_enrollments WHERE id = ?", [enrollment.id]);
        connection.release();

        console.log(`Verified progress in DB: ${check[0].progress}%`);

        if (check[0].progress === 45) {
            console.log("✅ SUCCESS: Progress updated and verified in database.");
        } else {
            console.log("❌ FAILURE: Progress mismatch in database.");
        }

    } catch (err) {
        console.error("Test error:", err);
    } finally {
        await closeDB();
        process.exit(0);
    }
}

testApi();
