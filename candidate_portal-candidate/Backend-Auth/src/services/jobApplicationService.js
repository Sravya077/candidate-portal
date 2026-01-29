import { v4 as uuidv4 } from 'uuid';
import {
    getJobCandidatesCollection,
    getSavedJobsCollection,
    getJobsCollection,
    getCandidatesCollection
} from '../db/index.js';
import { findOne, insertOne, deleteOne, find } from '../db/mysql.js';

/**
 * Apply for a job
 */
export async function applyForJob(candidateId, jobId, applicationData = {}) {
    // Use superadmin DB for job candidates
    const jobCandidatesCollection = await getJobCandidatesCollection('superadmin');

    // Check if already applied
    const existing = await findOne(jobCandidatesCollection, {
        job_id: jobId,
        candidate_id: candidateId
    });

    if (existing) {
        throw new Error('You have already applied for this job');
    }

    const application = {
        id: uuidv4(),
        job_id: jobId,
        candidate_id: candidateId,
        status: 'applied',
        notes: applicationData.notes || null,
        created_at: new Date(),
        updated_at: new Date()
    };

    await insertOne(jobCandidatesCollection, application);
    return application;
}

/**
 * Get candidate's applications
 */
export async function getCandidateApplications(candidateId) {
    const jobCandidatesCollection = await getJobCandidatesCollection('superadmin');
    const jobsCollection = await getJobsCollection('superadmin');

    // Get all applications for this candidate
    const applications = await find(jobCandidatesCollection, { candidate_id: candidateId });

    if (applications.length === 0) {
        return [];
    }

    // Get job details for each application
    const jobIds = applications.map(app => app.job_id);
    const jobs = await find(jobsCollection, { id: { $in: jobIds } });
    const jobMap = new Map(jobs.map(job => [job.id, job]));

    return applications.map(app => ({
        ...app,
        job: jobMap.get(app.job_id) || null
    }));
}

/**
 * Save a job
 */
export async function saveJob(candidateId, jobId) {
    const savedJobsCollection = await getSavedJobsCollection('superadmin');

    // Check if already saved
    const existing = await findOne(savedJobsCollection, {
        candidate_id: candidateId,
        job_id: jobId
    });

    if (existing) {
        return existing; // Already saved
    }

    const savedJob = {
        id: uuidv4(),
        candidate_id: candidateId,
        job_id: jobId,
        created_at: new Date()
    };

    await insertOne(savedJobsCollection, savedJob);
    return savedJob;
}

/**
 * Unsave a job
 */
export async function unsaveJob(candidateId, jobId) {
    const savedJobsCollection = await getSavedJobsCollection('superadmin');

    await deleteOne(savedJobsCollection, {
        candidate_id: candidateId,
        job_id: jobId
    });

    return { message: 'Job removed from saved list' };
}

/**
 * Get saved jobs
 */
export async function getSavedJobs(candidateId) {
    const savedJobsCollection = await getSavedJobsCollection('superadmin');
    const jobsCollection = await getJobsCollection('superadmin');

    const savedItems = await find(savedJobsCollection, { candidate_id: candidateId });

    if (savedItems.length === 0) {
        return [];
    }

    const jobIds = savedItems.map(item => item.job_id);
    const jobs = await find(jobsCollection, { id: { $in: jobIds } });

    return jobs;
}
