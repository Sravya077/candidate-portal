import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateJWT } from '../middleware/authMiddleware.js';
import {
    createOrGetVerification,
    addVerificationEducation,
    addVerificationExperience,
    upsertVerificationCriminal,
    getVerificationById
} from '../services/verificationService.js';
import { getVerificationStatus } from '../services/candidateVerificationStatusService.js';

const router = express.Router();

// Helper to get candidate verification
const getMyVerification = async (req) => {
    const candidateId = req.user.id;
    const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;
    return await createOrGetVerification(organizationId, candidateId);
};

// GET /verification/status
router.get('/status', authenticateJWT, async (req, res) => {
    try {
        const candidateId = req.user.id;
        const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;

        const status = await getVerificationStatus(candidateId, organizationId);
        res.json(status || {});
    } catch (error) {
        console.error('Error fetching verification status:', error);
        res.status(500).json({ error: error.message || 'Failed to fetch status' });
    }
});

// POST /verification/education
router.post('/education', authenticateJWT, async (req, res) => {
    try {
        const verification = await getMyVerification(req);
        const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;

        const result = await addVerificationEducation(
            organizationId,
            verification.id,
            req.user.id,
            req.body
        );
        res.status(201).json(result);
    } catch (error) {
        console.error('Error adding education:', error);
        res.status(500).json({ error: error.message || 'Failed to add education' });
    }
});

// POST /verification/experience
router.post('/experience', authenticateJWT, async (req, res) => {
    try {
        const verification = await getMyVerification(req);
        const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;

        const result = await addVerificationExperience(
            organizationId,
            verification.id,
            req.user.id,
            req.body
        );
        res.status(201).json(result);
    } catch (error) {
        console.error('Error adding experience:', error);
        res.status(500).json({ error: error.message || 'Failed to add experience' });
    }
});

// POST /verification/criminal
router.post('/criminal', authenticateJWT, async (req, res) => {
    try {
        const verification = await getMyVerification(req);
        const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;

        const result = await upsertVerificationCriminal(
            organizationId,
            verification.id,
            req.user.id,
            req.body
        );
        res.json(result);
    } catch (error) {
        console.error('Error updating criminal record:', error);
        res.status(500).json({ error: error.message || 'Failed to update criminal record' });
    }
});

// GET /verification/digital-cv/:username
router.get('/digital-cv/:username', async (req, res) => {
    try {
        // Logic to fetch public digital CV
        // For now, return a mock or basic info if actual service doesn't exist
        res.json({ message: 'Digital CV feature coming soon', username: req.params.username });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch Digital CV' });
    }
});

export default router;