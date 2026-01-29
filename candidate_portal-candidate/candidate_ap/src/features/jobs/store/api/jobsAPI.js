import { apiRequest } from '../../../../utils/api.js';

export const jobsAPI = {
  getJobs: async (filters = {}) => {
    // Get ALL jobs from superadmin database via candidate endpoint
    // This shows all jobs added by superadmin to all candidates (no filtering)
    const response = await apiRequest('/jobs/candidate', {
      method: 'GET',
      params: filters,
    });
    return response;
  },

  getJobById: async (jobId) => {
    const response = await apiRequest(`/jobs/${jobId}/candidate`, {
      method: 'GET',
    });
    return response;
  },

  applyToJob: async (jobId, applicationData) => {
    const response = await apiRequest(`/jobs/${jobId}/apply`, {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
    return response;
  },

  getApplications: async () => {
    const response = await apiRequest('/jobs/applications', {
      method: 'GET',
    });
    return response;
  },

  saveJob: async (jobId) => {
    const response = await apiRequest(`/jobs/${jobId}/save`, {
      method: 'POST',
    });
    return response;
  },

  unsaveJob: async (jobId) => {
    const response = await apiRequest(`/jobs/${jobId}/unsave`, {
      method: 'DELETE',
    });
    return response;
  },

  getSavedJobs: async () => {
    const response = await apiRequest('/jobs/saved', {
      method: 'GET',
    });
    return response;
  },
};

