import { apiRequest } from '../../../../utils/api.js';

// Helper function to detect if input is email or phone
const detectInputType = (input) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;

  if (emailRegex.test(input.trim())) {
    return 'email';
  } else if (phoneRegex.test(input.trim().replace(/\s/g, ''))) {
    return 'phoneNumber';
  }
  return null;
};

// Helper to format phone number
const formatPhoneNumber = (phone) => {
  return phone.replace(/\s/g, '').replace(/[^\d\+]/g, '');
};

export const authAPI = {
  // Candidate registration flow
  initiateRegistration: async (input) => {
    const type = detectInputType(input);
    if (!type) {
      throw new Error('Please enter a valid email or phone number');
    }

    const payload = type === 'email'
      ? { email: input.trim() }
      : { phoneNumber: formatPhoneNumber(input) };

    const response = await apiRequest('/candidates/initiate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response;
  },

  verifyRegistrationOTP: async (input, otp) => {
    const type = detectInputType(input);
    if (!type) {
      throw new Error('Please enter a valid email or phone number');
    }

    const payload = {
      ...(type === 'email' ? { email: input.trim() } : { phoneNumber: formatPhoneNumber(input) }),
      otp: otp.trim()
    };

    const response = await apiRequest('/candidates/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response;
  },

  completeRegistration: async (data) => {
    const response = await apiRequest('/candidates/complete-registration', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  checkPhone: async (phoneNumber) => {
    const response = await apiRequest('/candidates/check-phone', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber: formatPhoneNumber(phoneNumber) }),
    });
    return response;
  },

  // Forgot Password
  initiateForgotPassword: async (input) => {
    const type = detectInputType(input);
    if (!type) {
      throw new Error('Please enter a valid email or phone number');
    }

    const payload = type === 'email'
      ? { email: input.trim() }
      : { phoneNumber: formatPhoneNumber(input) };

    const response = await apiRequest('/candidates/forgot-password/initiate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response;
  },

  completeForgotPassword: async (data) => {
    const { input, otp, newPassword, confirmPassword } = data;
    const type = detectInputType(input);

    const payload = {
      ...(type === 'email' ? { email: input.trim() } : { phoneNumber: formatPhoneNumber(input) }),
      otp,
      newPassword,
      confirmPassword
    };

    const response = await apiRequest('/candidates/forgot-password/complete', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response;
  },

  // Candidate login
  candidateLogin: async (username, password) => {
    const response = await apiRequest('/auth/candidate/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    return response;
  },

  logout: async () => {
    const response = await apiRequest('/auth/logout', {
      method: 'POST',
    });
    return response;
  },

  getUserInfo: async () => {
    const response = await apiRequest('/auth/me', {
      method: 'GET',
    });
    return response;
  },

  refreshToken: async (refreshToken) => {
    const response = await apiRequest('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
    return response;
  },
};