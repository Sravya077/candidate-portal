import { createOrGetVerification, addVerificationDocument } from './src/services/verificationService.js';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Manually load env since we are not running via index.js
dotenv.config({ path: path.join(process.cwd(), '.env') });

async function test() {
    console.log('Testing createOrGetVerification and addVerificationDocument...');
    try {
        const candidateId = 'test-candidate-id-' + Date.now();
        const orgId = 'default';

        console.log(`Creating verification for ${candidateId} in org ${orgId}...`);
        const verification = await createOrGetVerification(orgId, candidateId);
        console.log('Verification:', verification);

        console.log('Attempting addVerificationDocument...');
        const result = await addVerificationDocument(orgId, verification.id, {
            candidateId: candidateId,
            documentCategory: 'education',
            documentType: 'degree',
            fileName: 'test.pdf',
            filePath: '/uploads/test.pdf',
            uploadedBy: 'tester'
        });
        console.log('Added doc:', result);

    } catch (error) {
        console.error('Test FAILED:', error);
        fs.writeFileSync('test-error.log', error.stack || error.toString());
    } finally {
        process.exit(0);
    }
}

test();
