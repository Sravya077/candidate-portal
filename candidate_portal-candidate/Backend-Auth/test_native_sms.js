
import { config } from './src/config/index.js';
// Native fetch available in Node 24

async function sendRawSMS(phoneNumber, message) {
    const formattedNumber = phoneNumber.startsWith('91') ? phoneNumber : '91' + phoneNumber;

    const params = new URLSearchParams({
        authkey: config.sms.authKey,
        mobiles: formattedNumber,
        message: message,
        sender: config.sms.senderId,
        route: config.sms.route,
        country: config.sms.country,
        DLT_TE_ID: config.sms.dltTeIdOtp
    });

    const smsUrl = `${config.sms.apiUrl}?${params.toString()}`;
    console.log(`[TEST] URL: ${config.sms.apiUrl}?authkey=***&${params.toString().split('&').slice(1).join('&')}`);

    try {
        const response = await fetch(smsUrl);
        const text = await response.text();
        return { success: response.ok, status: response.status, body: text };
    } catch (e) {
        return { success: false, error: e.message };
    }
}

async function runTests() {
    const phone = '9390233573';
    const otp = '999888';

    const templates = [
        `Your OTP for ValidProfile registration is ${otp}. Valid for 10 minutes. Do not share this OTP with anyone.`,
        `Your OTP for ValidProfile is ${otp}. Please do not share it with anyone.`,
        `Your OTP for ValidProfile is ${otp}`,
        `${otp} is the OTP for ValidProfile Registration. This OTP is valid for 10 minutes only.`,
        `Your ValidProfile verification code is ${otp}`
    ];

    console.log(`Starting native SMS tests for ${phone}...\n`);

    for (let i = 0; i < templates.length; i++) {
        console.log(`[Test ${i + 1}] Message: "${templates[i]}"`);
        const res = await sendRawSMS(phone, templates[i]);
        console.log(`Result: ${res.success ? 'SENT' : 'FAILED'} | Status: ${res.status} | Body: ${res.body}\n`);
        // Wait 2 seconds between sends to avoid rate limiting
        await new Promise(r => setTimeout(r, 2000));
    }

    console.log('Tests complete. Please check your phone and let me know WHICH ONE arrived.');
}

runTests();
