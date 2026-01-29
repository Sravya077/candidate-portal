import express from 'express';
import { authenticateJWT } from '../middleware/authMiddleware.js';
import { getCandidatesCollection } from '../db/index.js';
import { findOne, updateOne } from '../db/mysql.js';

const router = express.Router();

// GET /profile - Get current candidate profile
router.get('/', authenticateJWT, async (req, res) => {
    try {
        const candidateId = req.user.id;
        const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;
        const candidatesCollection = await getCandidatesCollection(organizationId);

        const candidate = await findOne(candidatesCollection, { id: candidateId });
        if (!candidate) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        res.json(candidate);
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

// PUT /profile - Update profile
router.put('/', authenticateJWT, async (req, res) => {
    try {
        const candidateId = req.user.id;
        const organizationId = req.user.tenantId === 'superadmin' ? 'superadmin' : req.user.tenantId;
        const candidatesCollection = await getCandidatesCollection(organizationId);

        const updates = { ...req.body, updated_at: new Date() };
        delete updates.id; // Prevent ID update
        delete updates.email; // Prevent email update (usually requires different flow)

        await updateOne(candidatesCollection, { id: candidateId }, updates);

        const updatedCandidate = await findOne(candidatesCollection, { id: candidateId });
        res.json(updatedCandidate);
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// GET /profile/orders - Mock
router.get('/orders', authenticateJWT, (req, res) => {
    res.json([]);
});

// GET /profile/notifications - Mock
router.get('/notifications', authenticateJWT, (req, res) => {
    res.json([]);
});

export default router;
