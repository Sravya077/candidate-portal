import { apiRequest } from '../../../../utils/api.js';

export const profileAPI = {
  getProfile: async () => {
    const response = await apiRequest('/profile', {
      method: 'GET',
    });
    return response;
  },
  
  updateProfile: async (profileData) => {
    const response = await apiRequest('/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
    return response;
  },
  
  getOrders: async () => {
    const response = await apiRequest('/profile/orders', {
      method: 'GET',
    });
    return response;
  },
  
  getNotifications: async () => {
    const response = await apiRequest('/profile/notifications', {
      method: 'GET',
    });
    return response;
  },
};

