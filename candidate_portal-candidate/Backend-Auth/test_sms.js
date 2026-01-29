
import { sendOTPSMS } from './src/services/smsService.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

async function testSMS() {
    const testNumber = '9951984655'; // The number from the screenshot
    const testOtp = '123456';

    console.log('Testing SMS for:', testNumber);
    try {
        const result = await sendOTPSMS(testNumber, testOtp);
        console.log('Final Result:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Test Failed:', error);
    }
}

testSMS();
