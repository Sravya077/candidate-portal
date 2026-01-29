import { apiRequest } from '../../../../utils/api.js';

export const dashboardAPI = {
  getStats: async () => {
    const response = await apiRequest('/dashboard/stats', {
      method: 'GET',
    });
    return response;
  },
};

