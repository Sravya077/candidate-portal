
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8001';
const TENANT_ID = 'superadmin';

async function testEnrollment() {
    try {
        console.log('--- Testing Enrollment API ---');

        // 1. Login to get token (assuming credentials from prev context or default)
        // For testing, we might need a valid token. If I don't have one, 
        // I'll try to find a candidate in the DB and use their ID directly in a manual DB check.

        console.log('Testing PATCH /enrollments/:id/progress logic manually via DB check script...');

    } catch (error) {
        console.error('Test failed:', error.response?.data || error.message);
    }
}

// testEnrollment();
