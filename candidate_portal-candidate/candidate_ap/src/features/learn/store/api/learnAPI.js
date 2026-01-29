import { apiRequest } from '../../../../utils/api.js';

export const learnAPI = {
  // Get all items by type
  getCourses: async (filters = {}) => {
    const response = await apiRequest('/learn/courses', {
      method: 'GET',
      params: filters,
    });
    return response;
  },

  getWebinars: async (filters = {}) => {
    const response = await apiRequest('/learn/webinars', {
      method: 'GET',
      params: filters,
    });
    return response;
  },

  getPodcasts: async (filters = {}) => {
    const response = await apiRequest('/learn/podcasts', {
      method: 'GET',
      params: filters,
    });
    return response;
  },

  getEvents: async (filters = {}) => {
    const response = await apiRequest('/learn/events', {
      method: 'GET',
      params: filters,
    });
    return response;
  },

  // Universal enrollment method for all item types
  enrollInItem: async (itemType, itemId, itemData) => {
    const response = await apiRequest('/enrollments', {
      method: 'POST',
      body: JSON.stringify({
        itemType,
        itemId: String(itemId),
        itemData
      })
    });
    return response;
  },

  // Get user's enrollments
  getEnrollments: async (itemType = null) => {
    const params = itemType ? { itemType } : {};
    const response = await apiRequest('/enrollments', {
      method: 'GET',
      params
    });
    return response;
  },

  // Remove enrollment
  removeEnrollment: async (enrollmentId) => {
    const response = await apiRequest(`/enrollments/${enrollmentId}`, {
      method: 'DELETE',
    });
    return response;
  },

  // Legacy methods for backward compatibility
  enrollInCourse: async (courseId, courseData) => {
    return learnAPI.enrollInItem('course', courseId, courseData);
  },

  registerForWebinar: async (webinarId, webinarData) => {
    return learnAPI.enrollInItem('webinar', webinarId, webinarData);
  },

  registerForEvent: async (eventId, eventData) => {
    return learnAPI.enrollInItem('event', eventId, eventData);
  },

  listenToPodcast: async (podcastId, podcastData) => {
    return learnAPI.enrollInItem('podcast', podcastId, podcastData);
  },

  // Get enrolled items (legacy)
  getEnrolledItems: async () => {
    return learnAPI.getEnrollments();
  },

  updateProgress: async (enrollmentId, progress) => {
    const response = await apiRequest(`/enrollments/${enrollmentId}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ progress })
    });
    return response;
  },
};

