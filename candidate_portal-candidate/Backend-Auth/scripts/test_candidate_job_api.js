import { connectDB, closeDB, getDB } from '../src/db/mysql.js';
import { getCandidateJobById, getCandidateVisibleJobs } from '../src/services/jobService.js';

async function verify() {
    try {
        await connectDB();
        const tenantId = 'superadmin';

        console.log('--- Fetching all visible jobs for candidate ---');
        const jobs = await getCandidateVisibleJobs(tenantId);
        console.log(`Found ${jobs.length} jobs.`);

        if (jobs.length > 0) {
            const firstJobId = jobs[0].id;
            console.log(`--- Fetching details for Job ID: ${firstJobId} (Candidate View) ---`);
            const jobDetail = await getCandidateJobById(tenantId, firstJobId);

            if (jobDetail) {
                console.log('✅ Job detail successfully fetched.');
                console.log('Fields present:', Object.keys(jobDetail).join(', '));

                // Check for sensitive fields that SHOULD NOT be there
                const sensitiveFields = ['internal_remarks', 'spoc_email', 'spoc_phone', 'manager_name'];
                const foundSensitive = sensitiveFields.filter(field => jobDetail[field] !== undefined);

                if (foundSensitive.length === 0) {
                    console.log('✅ No sensitive fields found in candidate view.');
                } else {
                    console.log('❌ Sensitive fields found:', foundSensitive.join(', '));
                }
            } else {
                console.log('❌ Job detail not found.');
            }
        } else {
            console.log('⚠️ No jobs available to test details.');
        }

    } catch (e) {
        console.error('Verification failed:', e);
    }
    await closeDB();
    process.exit(0);
}

verify();
