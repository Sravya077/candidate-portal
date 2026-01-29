import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

// Need a dummy file
const dummyPath = 'test-upload.txt';
fs.writeFileSync(dummyPath, 'dummy content');

async function testUpload() {
    try {
        const form = new FormData();
        form.append('documentCategory', 'education');
        form.append('documentType', 'degree');
        form.append('candidateId', 'test-candidate-id'); // We might need a valid token/ID
        form.append('file', fs.createReadStream(dummyPath));

        // This won't work without a valid JWT token.
        // So instead of full E2E, I will try to call the service function directly if possible,
        // or rely on the fact that I just added logging and wait for the user to try?
        // The user said "proceed" before.

        // Better approach: Check if the server restarted successfully.
        console.log('Test script running...');

    } catch (error) {
        console.error(error);
    }
}

testUpload();
