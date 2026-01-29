import { v4 as uuidv4 } from 'uuid';
import { getCandidateEnrollmentsCollection, find, findOne, insertOne, deleteOne } from '../db/index.js';


/**
 * Get all enrollments for a candidate
 * @param {string} candidateId - Candidate UUID
 * @param {string} itemType - Optional filter by type (course, webinar, podcast, event)
 * @returns {Promise<Array>} List of enrollments
 */
export async function getEnrollments(candidateId, itemType = null) {
    const enrollmentsCollection = await getCandidateEnrollmentsCollection('superadmin');

    const filter = { candidate_id: candidateId, status: 'active' };
    if (itemType) {
        filter.item_type = itemType;
    }

    const enrollments = await find(enrollmentsCollection, filter);

    return enrollments.map(enrollment => ({
        id: enrollment.id,
        candidateId: enrollment.candidate_id,
        itemType: enrollment.item_type,
        itemId: enrollment.item_id,
        itemTitle: enrollment.item_title,
        itemData: enrollment.item_data,
        progress: enrollment.progress || 0,
        enrolledAt: enrollment.enrolled_at,
        status: enrollment.status,
        createdAt: enrollment.created_at
    }));
}

/**
 * Add a new enrollment
 * @param {string} candidateId - Candidate UUID
 * @param {string} itemType - Type (course, webinar, podcast, event)
 * @param {string} itemId - Item identifier
 * @param {Object} itemData - Additional item data
 * @returns {Promise<Object>} Created enrollment
 */
export async function addEnrollment(candidateId, itemType, itemId, itemData) {
    const enrollmentsCollection = await getCandidateEnrollmentsCollection('superadmin');

    // Check if already enrolled
    const existing = await findOne(enrollmentsCollection, {
        candidate_id: candidateId,
        item_type: itemType,
        item_id: itemId
    });

    if (existing) {
        // If cancelled, reactivate
        if (existing.status === 'cancelled') {
            // Update isn't available in the simple CRUD, so we'd need to add it or just return existing
            // For now, return existing
            return {
                id: existing.id,
                candidateId: existing.candidate_id,
                itemType: existing.item_type,
                itemId: existing.item_id,
                itemTitle: existing.item_title,
                itemData: existing.item_data,
                enrolledAt: existing.enrolled_at,
                status: existing.status
            };
        }

        throw new Error('Already enrolled in this item');
    }

    const enrollmentId = uuidv4();

    // Extract payment data if present
    const paymentData = itemData.paymentData || null;

    await insertOne(enrollmentsCollection, {
        id: enrollmentId,
        candidate_id: candidateId,
        item_type: itemType,
        item_id: itemId,
        item_title: itemData.title || null,
        item_data: JSON.stringify(itemData),
        payment_id: paymentData?.razorpayPaymentId || null,
        payment_order_id: paymentData?.razorpayOrderId || null,
        payment_amount: paymentData?.amount || null,
        enrolled_at: new Date(),
        status: 'active',
        created_at: new Date(),
        updated_at: new Date()
    });

    return {
        id: enrollmentId,
        candidateId,
        itemType,
        itemId,
        itemTitle: itemData.title,
        itemData,
        paymentData,
        enrolledAt: new Date(),
        status: 'active'
    };
}

/**
 * Remove an enrollment
 * @param {string} candidateId - Candidate UUID
 * @param {string} enrollmentId - Enrollment UUID
 * @returns {Promise<Object>} Deletion result
 */
export async function removeEnrollment(candidateId, enrollmentId) {
    const enrollmentsCollection = await getCandidateEnrollmentsCollection('superadmin');

    const result = await deleteOne(enrollmentsCollection, {
        id: enrollmentId,
        candidate_id: candidateId
    });

    return { success: true, message: 'Enrollment removed successfully' };
}

/**
 * Check if candidate is enrolled in an item
 * @param {string} candidateId - Candidate UUID
 * @param {string} itemType - Type (course, webinar, podcast, event)
 * @param {string} itemId - Item identifier
 * @returns {Promise<boolean>} True if enrolled
 */
export async function isEnrolled(candidateId, itemType, itemId) {
    const enrollmentsCollection = await getCandidateEnrollmentsCollection('superadmin');

    const enrollment = await findOne(enrollmentsCollection, {
        candidate_id: candidateId,
        item_type: itemType,
        item_id: itemId,
        status: 'active'
    });

    return !!enrollment;
}

/**
 * Update enrollment progress
 * @param {string} candidateId - Candidate UUID
 * @param {string} enrollmentId - Enrollment UUID
 * @param {number} progress - Progress percentage (0-100)
 * @returns {Promise<Object>} Update result
 */
export async function updateEnrollmentProgress(candidateId, enrollmentId, progress) {
    const enrollmentsCollection = await getCandidateEnrollmentsCollection('superadmin');

    const enrollment = await findOne(enrollmentsCollection, {
        id: enrollmentId,
        candidate_id: candidateId
    });

    if (!enrollment) {
        throw new Error('Enrollment not found');
    }

    const newProgress = Math.min(100, Math.max(0, progress));

    await updateOne(enrollmentsCollection, { id: enrollmentId }, {
        progress: newProgress,
        status: newProgress === 100 ? 'completed' : enrollment.status,
        updated_at: new Date()
    });

    return { success: true, progress: newProgress };
}
