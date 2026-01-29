import express from 'express';
import { authenticateJWT } from '../middleware/authMiddleware.js';
import { getEnrollments, addEnrollment, removeEnrollment } from '../services/enrollmentService.js';

const router = express.Router();

// Mock Data with Unique IDs to prevent collisions with existing DB records
// In a real app, these would come from the database
const courses = [
    {
        id: "course_101",
        title: "React Advanced Patterns",
        instructor: "Sarah Johnson",
        price: 0,
        duration: 8,
        enrollments: 1240,
        rating: 4.8,
        level: "Advanced",
        category: "Programming",
        language: "English",
        description: "Master advanced React patterns and best practices",
        whatYouWillLearn: ["Advanced React patterns", "Performance optimization", "State management"],
        requirements: ["Basic React knowledge", "JavaScript fundamentals"],
        type: "Course"
    },
    {
        id: "course_102",
        title: "Full Stack Masterclass",
        instructor: "Michael Chen",
        price: 999,
        duration: 40,
        enrollments: 3890,
        rating: 4.9,
        level: "Intermediate",
        category: "Web Development",
        language: "English",
        description: "Complete full stack development course",
        whatYouWillLearn: ["Frontend development", "Backend APIs", "Database design"],
        requirements: ["Basic programming knowledge"],
        type: "Course"
    },
    {
        id: "course_103",
        title: "System Design & Architecture",
        instructor: "Dr. Priya Sharma",
        price: 1499,
        duration: 25,
        enrollments: 2100,
        rating: 4.7,
        level: "Advanced",
        category: "Programming",
        language: "English",
        description: "Learn system design principles",
        whatYouWillLearn: ["System architecture", "Scalability", "Distributed systems"],
        requirements: ["3+ years experience", "Computer science background"],
        type: "Course"
    }
];

const webinars = [
    {
        id: "webinar_201",
        title: "Career Growth in Tech 2024",
        scheduledDate: "2024-12-18 15:00",
        duration: 90,
        registrations: 450,
        capacity: 1000,
        host: "Sarah Johnson",
        price: 0,
        status: "upcoming",
        description: "Learn about career growth strategies in tech",
        type: "Webinar"
    },
    {
        id: "webinar_202",
        title: "AI in Modern Development",
        scheduledDate: "2024-12-20 14:00",
        duration: 90,
        registrations: 680,
        capacity: 1000,
        host: "Michael Chen",
        price: 0,
        status: "upcoming",
        description: "Explore AI integration in modern development",
        type: "Webinar"
    }
];

const podcasts = [
    {
        id: "podcast_301",
        title: "Tech Career Insights",
        host: "Sarah Johnson",
        duration: 45,
        listeners: 3456,
        rating: 4.9,
        category: "Career",
        description: "Weekly insights on tech careers",
        status: "published",
        price: 49,
        type: "Podcast"
    },
    {
        id: "podcast_302",
        title: "Code & Coffee",
        host: "Michael Chen",
        duration: 30,
        listeners: 5200,
        rating: 4.8,
        category: "Technology",
        description: "Programming tips and industry trends",
        status: "published",
        price: 49,
        type: "Podcast"
    },
    {
        id: "podcast_303",
        title: "Design Thinking Show",
        host: "Emma Wilson",
        duration: 40,
        listeners: 2800,
        rating: 4.7,
        category: "Education",
        description: "Product design and UX strategies",
        status: "published",
        price: 49,
        type: "Podcast"
    }
];

const events = [
    {
        id: "event_401",
        title: "Tech Meetup 2024",
        date: "2025-01-05 10:00",
        duration: 8,
        location: "Bangalore",
        attendees: 250,
        capacity: 500,
        organizer: "Tech Events Inc.",
        category: "Conference",
        price: 2499,
        status: "upcoming",
        description: "Annual tech meetup with industry leaders",
        type: "Event"
    },
    {
        id: "event_402",
        title: "Hackathon Weekend",
        date: "2025-01-12 09:00",
        duration: 48,
        location: "Online",
        attendees: 500,
        capacity: 1000,
        organizer: "Hackathon Organizers",
        category: "Workshop",
        price: 0,
        status: "upcoming",
        description: "48-hour coding challenge",
        type: "Event"
    }
];



// ... (existing mock data arrays stay for now as catalouge)

router.get('/courses', authenticateJWT, (req, res) => {
    res.json({ success: true, data: courses });
});

router.get('/webinars', authenticateJWT, (req, res) => {
    res.json({ success: true, data: webinars });
});

router.get('/podcasts', authenticateJWT, (req, res) => {
    res.json({ success: true, data: podcasts });
});

router.get('/events', authenticateJWT, (req, res) => {
    res.json({ success: true, data: events });
});

// Enrollment Endpoints - Connected to DB
router.get('/enrollments', authenticateJWT, async (req, res) => {
    try {
        const candidateId = req.user.id;
        const itemType = req.query.itemType; // Optional filter
        const enrollments = await getEnrollments(candidateId, itemType);
        res.json({ success: true, data: enrollments });
    } catch (error) {
        console.error('Error fetching enrollments:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch enrollments' });
    }
});

router.post('/enrollments', authenticateJWT, async (req, res) => {
    try {
        const candidateId = req.user.id;
        const { itemType, itemId, itemData } = req.body;

        if (!itemType || !itemId) {
            return res.status(400).json({ success: false, error: 'Missing itemType or itemId' });
        }

        const enrollment = await addEnrollment(candidateId, itemType, itemId, itemData || {});
        res.json({ success: true, data: enrollment });
    } catch (error) {
        if (error.message === 'Already enrolled in this item') {
            return res.status(400).json({ success: false, error: error.message });
        }
        console.error('Error adding enrollment:', error);
        res.status(500).json({ success: false, error: 'Failed to enroll' });
    }
});

router.delete('/enrollments/:id', authenticateJWT, async (req, res) => {
    try {
        const candidateId = req.user.id;
        const enrollmentId = req.params.id;
        await removeEnrollment(candidateId, enrollmentId);
        res.json({ success: true, message: 'Enrollment removed' });
    } catch (error) {
        console.error('Error removing enrollment:', error);
        res.status(500).json({ success: false, error: 'Failed to remove enrollment' });
    }
});

export default router;
