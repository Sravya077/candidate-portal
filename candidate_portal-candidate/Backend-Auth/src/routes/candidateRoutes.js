import express from 'express';
import { body, validationResult } from 'express-validator';
import axios from 'axios';
import {
  initiateCandidateRegistration,
  verifyCandidateOTP,
  completeCandidateRegistration,
} from '../services/candidateOTPService.js';
import { initiatePasswordReset, completePasswordReset } from '../services/candidatePasswordService.js';
import { authenticateJWT } from '../middleware/authMiddleware.js';
import {
  createOrGetVerification, upsertVerificationIdentificationDetails,
  upsertVerificationIdentificationDetailsMongo
} from '../services/verificationService.js';
import { validateEmailStrict, validatePhoneNumberStrict } from '../utils/validators.js';
import { getCandidatesCollection } from '../db/index.js';
import { findOne } from '../db/mysql.js';

const router = express.Router();

// Check if phone number is available
router.post('/check-phone', [
  body('phoneNumber').custom((value) => {
    return validatePhoneNumberStrict(value);
  }).withMessage('Invalid phone number format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { phoneNumber } = req.body;

    // Normalize phone number (remove spaces)
    const cleanPhone = phoneNumber.replace(/\s/g, '');

    const candidatesCollection = await getCandidatesCollection('superadmin');
    const existingCandidate = await findOne(candidatesCollection, { phone_number: cleanPhone });

    if (existingCandidate) {
      return res.status(200).json({
        exists: true,
        message: 'Phone number already in use'
      });
    }

    return res.status(200).json({
      exists: false,
      message: 'Phone number is available'
    });
  } catch (error) {
    console.error('Check phone error:', error);
    res.status(500).json({ error: 'Failed to check phone number availability' });
  }
});

router.post('/initiate', [
  body('email').optional().custom((value) => {
    if (value) return validateEmailStrict(value);
    return true;
  }),
  body('phoneNumber').optional().custom((value) => {
    if (value) return validatePhoneNumberStrict(value);
    return true;
  })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, phoneNumber } = req.body;
    if (!email && !phoneNumber) {
      return res.status(400).json({ error: 'Either email or phoneNumber is required' });
    }
    if (email && phoneNumber) {
      return res.status(400).json({ error: 'Provide either email OR phoneNumber, not both' });
    }
    const result = await initiateCandidateRegistration(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to initiate registration' });
  }
});
router.post('/verify-otp', [
  body('email').optional().custom((value) => {
    if (value) return validateEmailStrict(value);
    return true;
  }),
  body('phoneNumber').optional().custom((value) => {
    if (value) return validatePhoneNumberStrict(value);
    return true;
  }),
  body('otp').notEmpty().isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, phoneNumber } = req.body;
    if (!email && !phoneNumber) {
      return res.status(400).json({ error: 'Either email or phoneNumber is required' });
    }
    if (email && phoneNumber) {
      return res.status(400).json({ error: 'Provide either email OR phoneNumber, not both' });
    }
    const result = await verifyCandidateOTP(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to verify OTP' });
  }
});
router.post('/complete-registration', [
  body('email').isEmail().withMessage('Valid email is required (needed for login)'),
  body('email').isEmail().withMessage('Valid email is required (needed for login)'),
  body('phoneNumber').optional().custom((value) => {
    if (value) return validatePhoneNumberStrict(value);
    return true;
  }).withMessage('Invalid phone number format. Must be 10 digits starting with 6-9'),
  body('name').notEmpty().withMessage('name is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('collegeName').optional().isString(),
  body('education').optional().isString(),
  body('address').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const result = await completeCandidateRegistration(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to complete registration' });
  }
});
router.post(
  '/pan-verify',
  authenticateJWT,
  [
    body('panNumber')
      .notEmpty()
      .isLength({ min: 10, max: 10 })
      .withMessage('panNumber must be 10 characters'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      if (req.user?.userType !== 'CANDIDATE') {
        return res.status(403).json({ error: 'Only candidates can verify PAN' });
      }
      const { panNumber } = req.body;
      const apiKey = process.env.QUICKEKYC_API_KEY;
      const baseUrl = process.env.QUICKEKYC_BASE_URL || 'https://api.quickekyc.com/api/v1';
      if (!apiKey) {
        return res.status(500).json({ error: 'QUICKEKYC_API_KEY is not configured on server' });
      }
      const payload = {
        key: apiKey,
        id_number: panNumber,
      };
      let apiResponse;
      try {
        apiResponse = await axios.post(`${baseUrl}/pan/pan`, payload, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000,
        });
      } catch (err) {
        const statusCode = err.response?.status || 500;
        const message = err.response?.data?.message || err.message || 'PAN verification failed';
        return res.status(statusCode).json({
          error: 'PAN verification failed',
          message,
          raw: err.response?.data || null,
        });
      }
      const apiData = apiResponse.data || {};
      const actualData = apiData?.data || apiData;

      const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;
      const candidateId = req.user.id;
      const verification = await createOrGetVerification(organizationId, candidateId);

      // Robust mapping for PAN details
      const detailsPayload = {
        candidateId,
        identificationType: 'PAN',
        documentNumber: panNumber,
        fullName: actualData?.full_name || actualData?.fullName || actualData?.name || null,
        dateOfBirth: actualData?.dob || actualData?.date_of_birth || actualData?.dateOfBirth || actualData?.DOB || null,
        fatherName: actualData?.father_name || actualData?.fatherName || actualData?.fathers_name || null,
        address: actualData?.address || null,
        photoUrl: null,
        verificationText: JSON.stringify(apiData),
        verifiedBy: null,
        verifiedAt: new Date().toISOString(),
        isVerified: false, // Pending superadmin verification
      };

      const result = await upsertVerificationIdentificationDetails(
        organizationId,
        verification.id,
        candidateId,
        detailsPayload
      );
      return res.status(200).json({
        message: 'PAN verification completed',
        verificationId: verification.id,
        identificationId: result.id,
        apiResponse: apiData,
      });
    } catch (error) {
      console.error('PAN verification error:', error);
      res.status(500).json({ error: error.message || 'Failed to verify PAN' });
    }
  }
);
router.post(
  '/aadhaar-generate-otp',
  authenticateJWT,
  [
    body('aadharNumber')
      .notEmpty()
      .isLength({ min: 12, max: 12 })
      .withMessage('aadharNumber must be 12 digits'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      if (req.user?.userType !== 'CANDIDATE') {
        return res.status(403).json({ error: 'Only candidates can verify Aadhaar' });
      }
      const { aadharNumber } = req.body;
      const apiKey = process.env.QUICKEKYC_API_KEY;
      const baseUrl = process.env.QUICKEKYC_BASE_URL || 'https://api.quickekyc.com/api/v1';
      if (!apiKey) {
        return res.status(500).json({ error: 'QUICKEKYC_API_KEY is not configured on server' });
      }
      const payload = {
        key: apiKey,
        id_number: aadharNumber,
      };

      let apiResponse;
      try {
        apiResponse = await axios.post(`${baseUrl}/aadhaar-v2/generate-otp`, payload, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000,
        });
      } catch (err) {
        const statusCode = err.response?.status || 500;
        const message = err.response?.data?.message || err.message || 'OTP generation failed';
        return res.status(statusCode).json({
          status: 'error',
          message,
          raw: err.response?.data || null,
        });
      }
      const apiData = apiResponse.data || {};
      if (apiData.status === 'success') {
        return res.status(200).json({
          status: 'success',
          message: 'OTP sent successfully.',
          request_id: apiData.request_id,
        });
      } else {
        return res.status(400).json({
          status: 'error',
          message: apiData.message || 'OTP generation failed.',
        });
      }
    } catch (error) {
      console.error('Aadhaar OTP generation error:', error);
      res.status(500).json({
        status: 'error',
        message: error.message || 'Failed to generate OTP'
      });
    }
  }
);
router.post(
  '/aadhaar-verify-otp',
  authenticateJWT,
  [
    body('otp')
      .notEmpty()
      .withMessage('OTP is required'),
    body('request_id')
      .notEmpty()
      .withMessage('request_id is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      if (req.user?.userType !== 'CANDIDATE') {
        return res.status(403).json({ error: 'Only candidates can verify Aadhaar' });
      }
      const { otp, request_id } = req.body;
      const apiKey = process.env.QUICKEKYC_API_KEY;
      const baseUrl = process.env.QUICKEKYC_BASE_URL || 'https://api.quickekyc.com/api/v1';
      if (!apiKey) {
        return res.status(500).json({ error: 'QUICKEKYC_API_KEY is not configured on server' });
      }
      const payload = {
        key: apiKey,
        request_id: request_id,
        otp: otp,
      };
      let apiResponse;
      try {
        apiResponse = await axios.post(`${baseUrl}/aadhaar-v2/submit-otp`, payload, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000,
        });
      } catch (err) {
        const statusCode = err.response?.status || 500;
        const message = err.response?.data?.message || err.message || 'Aadhaar verification failed';
        return res.status(statusCode).json({
          status: 'error',
          message,
          raw: err.response?.data || null,
        });
      }
      const apiData = apiResponse.data || {};
      if (apiData.status === 'success') {
        const filteredData = { ...apiData.data };
        delete filteredData.zip_data;
        const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;
        const candidateId = req.user.id;
        const verification = await createOrGetVerification(organizationId, candidateId);
        const aadharNumber = filteredData.aadhaar_number || '';
        const detailsPayload = {
          candidateId,
          identificationType: 'AADHAAR',
          documentNumber: aadharNumber,
          fullName: filteredData.full_name || null,
          dateOfBirth: filteredData.dob || null,
          fatherName: filteredData.father_name || null,
          address: filteredData.address || filteredData.state || null,
          photoUrl: filteredData.profile_image ? `data:image/jpeg;base64,${filteredData.profile_image}` : null,
          verificationText: JSON.stringify({ ...filteredData, request_id: apiData.request_id }),
          verifiedBy: null,
          verifiedAt: new Date().toISOString(),
          isVerified: false, // Pending superadmin verification
        };
        const result = await upsertVerificationIdentificationDetailsMongo(
          organizationId,
          verification.id,
          candidateId,
          detailsPayload
        );
        return res.status(200).json({
          status: 'success',
          message: 'Aadhaar verification completed',
          verificationId: verification.id,
          identificationId: result.id,
          data: filteredData,
        });
      } else {
        return res.status(400).json({
          status: 'error',
          message: apiData.message || 'Verification failed.',
        });
      }
    } catch (error) {
      console.error('Aadhaar verification error:', error);
      res.status(500).json({
        status: 'error',
        message: error.message || 'Failed to verify Aadhaar'
      });
    }
  }
);

/**
 * Forgot Password - Initiate
 */
/**
 * @swagger
 * /candidates/forgot-password/initiate:
 *   post:
 *     summary: Initiate password reset
 *     description: Sends an OTP to the registered email or phone number.
 *     tags: [Candidates]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordInitiateRequest'
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: OTP sent successfully
 *                 otpSent:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Invalid input or account not found
 *       404:
 *         description: Account not found
 */
router.post('/forgot-password/initiate', [
  body('email').optional().custom((value) => {
    if (value) return validateEmailStrict(value);
    return true;
  }),
  body('phoneNumber').optional().custom((value) => {
    if (value) return validatePhoneNumberStrict(value);
    return true;
  })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, phoneNumber } = req.body;
    if (!email && !phoneNumber) return res.status(400).json({ error: 'Email or Phone Number is required' });

    const result = await initiatePasswordReset(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to initiate password reset' });
  }
});

/**
 * Forgot Password - Complete
 */
/**
 * @swagger
 * /candidates/forgot-password/complete:
 *   post:
 *     summary: Complete password reset
 *     description: Verifies OTP and updates the password.
 *     tags: [Candidates]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordCompleteRequest'
 *     responses:
 *       200:
 *         description: Password updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Password updated successfully
 *       400:
 *         description: Invalid OTP or passwords do not match
 */
router.post('/forgot-password/complete', [
  body('email').optional().custom((value) => {
    if (value) return validateEmailStrict(value);
    return true;
  }),
  body('phoneNumber').optional().custom((value) => {
    if (value) return validatePhoneNumberStrict(value);
    return true;
  }),
  body('otp').notEmpty().isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  body('newPassword').notEmpty().isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { newPassword, confirmPassword } = req.body;
    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    const result = await completePasswordReset(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to reset password' });
  }
});

export default router;