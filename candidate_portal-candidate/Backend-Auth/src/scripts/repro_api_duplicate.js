
import axios from 'axios';

const BASE_URL = 'http://localhost:8001';
const TEST_PHONE = '8888888888'; // Use a valid 10 digit number starting with 8
const EMAIL_A = `userA_${Date.now()}@test.com`;
const EMAIL_B = `userB_${Date.now()}@test.com`;

async function runTest() {
    console.log("🚀 Starting API Duplicate Registration Test...");
    console.log(`Target: ${BASE_URL}`);

    try {
        // --- USER A ---
        console.log(`\n👤 registering User A (${EMAIL_A}, ${TEST_PHONE})...`);

        // 1. Initiate
        let res = await axios.post(`${BASE_URL}/candidates/initiate`, { email: EMAIL_A });
        console.log("   Initiate A:", res.status);
        const otpA = res.data.otp;
        if (!otpA) throw new Error("No OTP returned for User A. Ensure config.showOtp is true.");
        console.log("   OTP A:", otpA);

        // 2. Verify
        res = await axios.post(`${BASE_URL}/candidates/verify-otp`, { email: EMAIL_A, otp: otpA });
        console.log("   Verify A:", res.status);

        // 3. Complete
        res = await axios.post(`${BASE_URL}/candidates/complete-registration`, {
            email: EMAIL_A,
            phoneNumber: TEST_PHONE,
            name: "User A",
            password: "password123"
        });
        console.log("✅ Complete A: Success (200/201)");


        // --- USER B ---
        console.log(`\n👤 registering User B (${EMAIL_B}, ${TEST_PHONE})...`);

        // 4. Initiate
        res = await axios.post(`${BASE_URL}/candidates/initiate`, { email: EMAIL_B });
        console.log("   Initiate B:", res.status);
        const otpB = res.data.otp;
        console.log("   OTP B:", otpB);

        // 5. Verify
        res = await axios.post(`${BASE_URL}/candidates/verify-otp`, { email: EMAIL_B, otp: otpB });
        console.log("   Verify B:", res.status);

        // 6. Complete (EXPECT FAILURE)
        console.log("   Attempting Complete B with SAME phone...");
        try {
            res = await axios.post(`${BASE_URL}/candidates/complete-registration`, {
                email: EMAIL_B,
                phoneNumber: TEST_PHONE,
                name: "User B",
                password: "password123"
            });
            console.log("❌ FAILURE: User B registration SUCCEEDED! Duplicate phone accepted.");
        } catch (err) {
            if (err.response && err.response.status === 400) {
                console.log("✅ SUCCESS: User B registration FAILED with 400.");
                console.log("   Error:", err.response.data);
            } else {
                console.log("❓ UNEXPECTED ERROR on User B:", err.message);
                if (err.response) console.log(err.response.data);
            }
        }

    } catch (err) {
        console.error("❌ Fatal Error:", err.message);
        if (err.response) console.error(err.response.data);
    }
}

runTest();
