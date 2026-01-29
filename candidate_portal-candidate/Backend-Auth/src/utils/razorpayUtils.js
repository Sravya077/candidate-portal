import Razorpay from 'razorpay';

export const getRazorpayCredentials = () => {
    const keyId = (process.env.RAZORPAY_KEY_ID || 'rzp_test_dAILQsE3i9BA6L').trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET ? process.env.RAZORPAY_KEY_SECRET.trim() : null;
    return { keyId, keySecret };
};

export const initializeRazorpay = (keyId, keySecret) => {
    if (!keySecret || keySecret === 'your_razorpay_secret_key' || keySecret === 'test_secret_key') {
        return null;
    }
    try {
        return new Razorpay({
            key_id: keyId,
            key_secret: keySecret
        });
    } catch (error) {
        console.error('❌ Failed to initialize Razorpay:', error);
        return null;
    }
};
