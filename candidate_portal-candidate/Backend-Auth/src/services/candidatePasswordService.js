import bcrypt from 'bcrypt';
import { getCandidatesCollection, getCandidateLoginCollection } from '../db/index.js';
import { findOne, updateOne } from '../db/mysql.js';
import { sendOTPEmail } from './emailService.js';
import { sendOTPSMS } from './smsService.js';

/**
 * Generate 6-digit OTP
 */
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Initiate Password Reset
 * - Finds candidate by email/phone.
 * - Checks if registered.
 * - Generates and sends OTP.
 */
export async function initiatePasswordReset(payload) {
    const { email, phoneNumber } = payload;

    if (!email && !phoneNumber) {
        throw new Error('Either email or phoneNumber is required');
    }

    // Only support global candidates (superadmin)
    const candidatesCollection = await getCandidatesCollection('superadmin');

    let candidate = null;
    if (email) {
        candidate = await findOne(candidatesCollection, { email });
    } else if (phoneNumber) {
        candidate = await findOne(candidatesCollection, { phone_number: phoneNumber });
    }

    if (!candidate) {
        throw new Error('Account not found. Please register first.');
    }

    if (!candidate.is_registered) {
        throw new Error('Account not registered. Please complete registration first.');
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiresAt = new Date();
    otpExpiresAt.setMinutes(otpExpiresAt.getMinutes() + 10); // 10 min validity

    // Update candidate with OTP
    await updateOne(
        candidatesCollection,
        { id: candidate.id },
        {
            otp: otp,
            otp_expires_at: otpExpiresAt,
            updated_at: new Date()
        }
    );

    // Send OTP
    let otpSent = false;
    let otpError = null;
    const identifier = email || phoneNumber;

    try {
        if (email) {
            // Send email
            const emailResult = await sendOTPEmail(email, candidate.name || 'User', otp);
            otpSent = emailResult.success;
            if (!otpSent) otpError = emailResult.message;
        } else if (phoneNumber) {
            // Send SMS
            const smsResult = await sendOTPSMS(phoneNumber, otp);
            otpSent = smsResult.success;
            if (!otpSent) otpError = smsResult.message;
        }
    } catch (error) {
        console.error('Error sending reset OTP:', error);
        otpError = error.message;
    }

    return {
        message: otpSent ? 'OTP sent successfully' : 'OTP generated but sending failed',
        otpSent,
        identifier, // Return confirmed identifier
        ...(otpError && { warning: otpError })
    };
}

/**
 * Complete Password Reset
 * - Verifies OTP.
 * - Updates password in candidate_login.
 * - Clears OTP.
 */
export async function completePasswordReset(payload) {
    const { email, phoneNumber, otp, newPassword } = payload;

    if (!otp || !newPassword) {
        throw new Error('OTP and new password are required');
    }

    const candidatesCollection = await getCandidatesCollection('superadmin');

    let candidate = null;
    if (email) {
        candidate = await findOne(candidatesCollection, { email });
    } else if (phoneNumber) {
        candidate = await findOne(candidatesCollection, { phone_number: phoneNumber });
    }

    if (!candidate) {
        throw new Error('Account not found.');
    }

    // Verify OTP
    if (!candidate.otp || candidate.otp !== otp) {
        throw new Error('Invalid OTP');
    }

    if (candidate.otp_expires_at && new Date(candidate.otp_expires_at) < new Date()) {
        throw new Error('OTP expired');
    }

    // Update Password in candidate_login table
    const candidateLoginCollection = await getCandidateLoginCollection();
    const existingLogin = await findOne(candidateLoginCollection, { candidate_id: candidate.id });

    if (!existingLogin) {
        throw new Error('Login record not found. Please contact support.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await updateOne(
        candidateLoginCollection,
        { id: existingLogin.id },
        {
            password_hash: passwordHash,
            updated_at: new Date()
        }
    );

    // Clear OTP from candidates table
    await updateOne(
        candidatesCollection,
        { id: candidate.id },
        {
            otp: null,
            otp_expires_at: null,
            updated_at: new Date()
        }
    );

    return {
        message: 'Password updated successfully. Please login with your new password.'
    };
}