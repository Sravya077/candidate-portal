import express from 'express';
import { authenticateJWT } from '../middleware/authMiddleware.js';
import { getEnrollments, addEnrollment, removeEnrollment, updateEnrollmentProgress } from '../services/enrollmentService.js';
import { getRazorpayCredentials, initializeRazorpay } from '../utils/razorpayUtils.js';
import crypto from 'crypto';

const router = express.Router();

/**
 * GET /enrollments
 * Get all enrollments for the authenticated candidate
 */
router.get('/', authenticateJWT, async (req, res) => {
    try {
        const userType = req.user?.userType || req.user?.user_type;
        const userTypeUpper = userType ? String(userType).toUpperCase() : '';

        if (userTypeUpper !== 'CANDIDATE') {
            return res.status(403).json({
                success: false,
                error: 'Only candidates can view enrollments'
            });
        }

        const candidateId = req.user.id;
        const { itemType } = req.query;

        const enrollments = await getEnrollments(candidateId, itemType || null);

        res.json({
            success: true,
            data: enrollments
        });
    } catch (error) {
        console.error('❌ Error fetching enrollments:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to fetch enrollments'
        });
    }
});

/**
 * POST /enrollments
 * Create a new enrollment
 */
router.post('/', authenticateJWT, async (req, res) => {
    try {
        const userType = req.user?.userType || req.user?.user_type;
        const userTypeUpper = userType ? String(userType).toUpperCase() : '';

        if (userTypeUpper !== 'CANDIDATE') {
            return res.status(403).json({
                success: false,
                error: 'Only candidates can enroll'
            });
        }

        const candidateId = req.user.id;
        const { itemType, itemId, itemData } = req.body;

        if (!itemType || !itemId || !itemData) {
            return res.status(400).json({
                success: false,
                error: 'itemType, itemId, and itemData are required'
            });
        }

        const enrollment = await addEnrollment(candidateId, itemType, itemId, itemData);

        res.json({
            success: true,
            message: 'Enrolled successfully',
            data: enrollment
        });
    } catch (error) {
        console.error('❌ Error creating enrollment:', error);
        res.status(400).json({
            success: false,
            error: error.message || 'Failed to enroll'
        });
    }
});

/**
 * DELETE /enrollments/:enrollmentId
 * Remove an enrollment
 */
router.delete('/:enrollmentId', authenticateJWT, async (req, res) => {
    try {
        const userType = req.user?.userType || req.user?.user_type;
        const userTypeUpper = userType ? String(userType).toUpperCase() : '';

        if (userTypeUpper !== 'CANDIDATE') {
            return res.status(403).json({
                success: false,
                error: 'Only candidates can remove enrollments'
            });
        }

        const candidateId = req.user.id;
        const { enrollmentId } = req.params;

        const result = await removeEnrollment(candidateId, enrollmentId);

        res.json({
            success: true,
            message: result.message
        });
    } catch (error) {
        console.error('❌ Error removing enrollment:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to remove enrollment'
        });
    }
});

/**
 * PATCH /enrollments/:enrollmentId/progress
 * Update enrollment progress
 */
router.patch('/:enrollmentId/progress', authenticateJWT, async (req, res) => {
    try {
        const userType = req.user?.userType || req.user?.user_type;
        const userTypeUpper = userType ? String(userType).toUpperCase() : '';

        if (userTypeUpper !== 'CANDIDATE') {
            return res.status(403).json({
                success: false,
                error: 'Only candidates can update progress'
            });
        }

        const candidateId = req.user.id;
        const { enrollmentId } = req.params;
        const { progress } = req.body;

        if (progress === undefined) {
            return res.status(400).json({
                success: false,
                error: 'Progress value is required'
            });
        }

        const result = await updateEnrollmentProgress(candidateId, enrollmentId, progress);

        res.json(result);
    } catch (error) {
        console.error('❌ Error updating enrollment progress:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to update progress'
        });
    }
});

/**
 * POST /enrollments/payment/create-order
 * Create a Razorpay order for enrollment
 */
router.post('/payment/create-order', authenticateJWT, async (req, res) => {
    try {
        const userType = req.user?.userType || req.user?.user_type;
        const userTypeUpper = userType ? String(userType).toUpperCase() : '';

        if (userTypeUpper !== 'CANDIDATE') {
            return res.status(403).json({
                success: false,
                error: 'Only candidates can make payments'
            });
        }

        const candidateId = req.user.id;
        const { amount, itemType, itemId, itemTitle } = req.body;

        if (!amount || !itemType || !itemId) {
            return res.status(400).json({
                success: false,
                error: 'Amount, itemType, and itemId are required'
            });
        }

        const { keyId, keySecret } = getRazorpayCredentials();
        const razorpay = initializeRazorpay(keyId, keySecret);

        if (!razorpay) {
            return res.status(500).json({
                success: false,
                error: 'Payment gateway not configured'
            });
        }

        const timestamp = Date.now().toString();
        const shortCandidateId = candidateId.substring(0, 8).replace(/-/g, '');
        const shortTimestamp = timestamp.slice(-8);
        const receipt = `ENR_${shortCandidateId}_${shortTimestamp}`;

        const options = {
            amount: Math.round(parseFloat(amount) * 100), // Amount in paise
            currency: 'INR',
            receipt: receipt,
            notes: {
                candidateId: candidateId,
                itemType: itemType,
                itemId: String(itemId),
                itemTitle: itemTitle || 'Enrollment'
            }
        };

        const order = await razorpay.orders.create(options);

        res.json({
            success: true,
            data: {
                orderId: order.id,
                amount: parseFloat(amount),
                currency: order.currency,
                razorpayKeyId: keyId
            }
        });

    } catch (error) {
        console.error('❌ Error creating enrollment payment order:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to create payment order'
        });
    }
});

/**
 * POST /enrollments/payment/verify
 * Verify Razorpay payment and create enrollment
 */
router.post('/payment/verify', authenticateJWT, async (req, res) => {
    try {
        const userType = req.user?.userType || req.user?.user_type;
        const userTypeUpper = userType ? String(userType).toUpperCase() : '';

        if (userTypeUpper !== 'CANDIDATE') {
            return res.status(403).json({
                success: false,
                error: 'Only candidates can verify payments'
            });
        }

        const candidateId = req.user.id;
        const {
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
            amount,
            itemType,
            itemId,
            itemData
        } = req.body;

        const { keyId, keySecret } = getRazorpayCredentials();

        if (!keySecret) {
            return res.status(500).json({
                success: false,
                error: 'Payment gateway configuration error'
            });
        }

        // Verify signature
        const text = `${razorpayOrderId}|${razorpayPaymentId}`;
        const generatedSignature = crypto
            .createHmac('sha256', keySecret)
            .update(text)
            .digest('hex');

        if (generatedSignature !== razorpaySignature) {
            return res.status(400).json({
                success: false,
                error: 'Invalid payment signature'
            });
        }

        // Add payment data to itemData
        const finalItemData = {
            ...itemData,
            paymentData: {
                razorpayPaymentId,
                razorpayOrderId,
                amount: parseFloat(amount),
                status: 'completed'
            }
        };

        // Create enrollment
        const enrollment = await addEnrollment(candidateId, itemType, itemId, finalItemData);

        res.json({
            success: true,
            message: 'Payment verified and enrollment successful',
            data: enrollment
        });

    } catch (error) {
        console.error('❌ Error verifying enrollment payment:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to verify payment'
        });
    }
});

export default router;

