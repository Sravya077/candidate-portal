import express from 'express';
import { authenticateJWT } from '../middleware/authMiddleware.js';
import { getCandidateApplications } from '../services/jobApplicationService.js';
import { getEnrollments } from '../services/enrollmentService.js';
import { createOrGetVerification, getVerificationById } from '../services/verificationService.js';

const router = express.Router();

router.get('/stats', authenticateJWT, async (req, res) => {
    try {
        const candidateId = req.user.id;
        const tenantId = req.user.tenantId || 'superadmin';
        const userType = (req.user?.userType || req.user?.user_type || '').toUpperCase();

        if (userType !== 'CANDIDATE') {
            return res.json({
                profileViews: 0,
                applications: 0,
                coursesEnrolled: 0,
                webinarsRegistered: 0,
                eventsRegistered: 0,
                podcastsListened: 0,
                testsCompleted: 0,
                certifications: 0,
                responseRate: 0,
                profileCompletion: 0,
                applicationStatus: { applied: 0, underReview: 0, interview: 0, rejected: 0, accepted: 0 },
                skills: [],
                activity: []
            });
        }

        // Fetch data with individual error handling
        let applications = [];
        let enrollments = [];
        let verification = { identificationDetails: [], personalDetails: [], education: [], experience: [] };

        // Fetch data with individual error handling using Promise.allSettled
        const [appResult, enrResult] = await Promise.allSettled([
            getCandidateApplications(candidateId),
            getEnrollments(candidateId)
        ]);

        if (appResult.status === 'fulfilled') {
            applications = appResult.value || [];
        } else {
            console.error('Error fetching applications for dashboard:', appResult.reason);
        }

        if (enrResult.status === 'fulfilled') {
            enrollments = enrResult.value || [];
        } else {
            console.error('Error fetching enrollments for dashboard:', enrResult.reason);
        }

        try {
            const vData = await createOrGetVerification(tenantId, candidateId);
            if (vData && vData.id) {
                const fullV = await getVerificationById(tenantId, vData.id);
                if (fullV) verification = fullV;
            }
        } catch (err) {
            console.error('Error fetching verification data for dashboard:', err);
        }

        // Aggregate application states
        const appStats = applications.reduce((acc, app) => {
            const status = (app?.status || 'applied').toLowerCase();
            if (status.includes('review')) acc.underReview++;
            else if (status.includes('interview')) acc.interview++;
            else if (status.includes('reject')) acc.rejected++;
            else if (status.includes('accept') || status.includes('offer')) acc.accepted++;
            else acc.applied++;
            return acc;
        }, { applied: 0, underReview: 0, interview: 0, rejected: 0, accepted: 0 });

        // Aggregate enrollment types
        const enrollmentStats = enrollments.reduce((acc, enr) => {
            const type = (enr?.itemType || 'course').toLowerCase();
            if (type === 'course') acc.courses++;
            else if (type === 'webinar') acc.webinars++;
            else if (type === 'event') acc.events++;
            else if (type === 'podcast') acc.podcasts++;
            return acc;
        }, { courses: 0, webinars: 0, events: 0, podcasts: 0 });

        // Calculate Profile Completion
        let completion = 20; // Start with 20% for registration
        if (verification?.identificationDetails?.length > 0) completion += 20;
        if (verification?.personalDetails?.length > 0) completion += 20;
        if (verification?.education?.length > 0) completion += 20;
        if (verification?.experience?.length > 0) completion += 20;

        res.json({
            profileViews: 0,
            applications: applications.length,
            coursesEnrolled: enrollmentStats.courses,
            webinarsRegistered: enrollmentStats.webinars,
            eventsRegistered: enrollmentStats.events,
            podcastsListened: enrollmentStats.podcasts,
            testsCompleted: 0,
            certifications: 0,
            responseRate: 0,
            profileCompletion: Math.min(100, completion),
            applicationStatus: appStats,
            skills: [
                { name: 'React', progress: 80 },
                { name: 'Node.js', progress: 65 },
                { name: 'SQL', progress: 60 }
            ],
            activity: []
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});

export default router;
