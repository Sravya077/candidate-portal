import { apiRequest } from '../../../../utils/api.js';
import axiosInstance from '../../../../config/axios.js';

export const verificationAPI = {
  /**
   * Get candidate's personal verification status and details
   */
  getMyDetails: async () => {
    const response = await apiRequest('/verifications/my-details', {
      method: 'GET',
    });
    return response;
  },

  /**
   * Apply for reverification
   */
  reverifyCandidate: async () => {
    const response = await apiRequest('/verifications/reverify', {
      method: 'POST',
    });
    return response;
  },

  /**
   * PAN Verification
   * @param {string} panNumber - PAN card number
   */
  panVerify: async (panNumber) => {
    const response = await apiRequest('/candidates/pan-verify', {
      method: 'POST',
      body: JSON.stringify({ panNumber }),
    });
    return response;
  },

  /**
   * Aadhaar OTP Generation
   * @param {string} aadharNumber - Aadhaar card number
   */
  aadhaarGenerateOTP: async (aadharNumber) => {
    const response = await apiRequest('/candidates/aadhaar-generate-otp', {
      method: 'POST',
      body: JSON.stringify({ aadharNumber }),
    });
    return response;
  },

  /**
   * Aadhaar OTP Verification
   * @param {string} otp - OTP received on mobile
   * @param {string} request_id - Request ID from generate-otp step
   */
  aadhaarVerifyOTP: async (otp, request_id) => {
    const response = await apiRequest('/candidates/aadhaar-verify-otp', {
      method: 'POST',
      body: JSON.stringify({ otp, request_id }),
    });
    return response;
  },

  /**
   * Upload a verification document
   * @param {Object} data - Upload data
   * @param {File} data.file - File object
   * @param {string} data.documentCategory - 'education' | 'experience' | 'identity' | etc.
   * @param {string} data.documentType - e.g. 'degree_certificate'
   */
  uploadDocument: async ({ file, documentCategory, documentType }) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentCategory', documentCategory);
    formData.append('documentType', documentType);

    const response = await axiosInstance.post('/verifications/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  // Legacy/Internal methods (keeping for compatibility)
  getMyVerification: async () => {
    const response = await apiRequest('/verifications/my-verification', {
      method: 'GET',
    });
    return response;
  },

  getVerificationStatus: async () => {
    const response = await apiRequest('/verification/status', {
      method: 'GET',
    });
    return response;
  },

  submitSection: async (section, data) => {
    const response = await apiRequest(`/verification/${section}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  getDocuments: async () => {
    const response = await apiRequest('/verifications/documents', {
      method: 'GET',
    });
    return response;
  },

  addEducation: async (verificationId, data) => {
    // Singular route optimized for candidates
    const response = await apiRequest('/verification/education', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  addExperience: async (verificationId, data) => {
    // Singular route optimized for candidates
    const response = await apiRequest('/verification/experience', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  addEmergencyContact: async (verificationId, data) => {
    // Plural route still needed if singular not implemented for this
    const response = await apiRequest(`/verifications/${verificationId}/emergency`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  getDigitalCV: async (username) => {
    const response = await apiRequest(`/verification/digital-cv/${username}`, {
      method: 'GET',
    });
    return response;
  },

  applyForVerification: async ({ candidateId, verificationId, selectedItems, includeCriminal }) => {
    const verifications = selectedItems.map(item => ({
      verificationId: verificationId,
      verificationType: item,
      amount: 0
    }));

    if (includeCriminal) {
      verifications.push({
        verificationId: verificationId,
        verificationType: 'criminal',
        amount: 0
      });
    }

    const response = await apiRequest('/payments/candidate', {
      method: 'POST',
      body: JSON.stringify({
        candidateId: candidateId,
        totalAmount: 0,
        paymentStatus: 'completed',
        paymentMethod: 'FREE',
        paymentType: 'candidate_verification',
        description: 'Verification application',
        services: [],
        verifications: verifications,
        selectedItems: selectedItems,
        includeCriminal: includeCriminal
      }),
    });

    return response;
  },

  /**
   * Submit personal details and emergency contacts
   * @param {string} verificationId - ID of the verification record
   * @param {Object} data - Personal details data
   */
  submitPersonalDetails: async (verificationId, data) => {
    const response = await apiRequest(`/verifications/${verificationId}/personal`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  /**
   * Add an emergency contact
   * @param {string} verificationId - ID of the verification record
   * @param {Object} data - Emergency contact data
   */
  addEmergencyContact: async (verificationId, data) => {
    const response = await apiRequest(`/verifications/${verificationId}/emergency`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },

  deleteEducation: async (verificationId, educationId) => {
    const response = await apiRequest(`/verifications/${verificationId}/education/${educationId}`, {
      method: 'DELETE',
    });
    return response;
  },

  deleteExperience: async (verificationId, experienceId) => {
    const response = await apiRequest(`/verifications/${verificationId}/experience/${experienceId}`, {
      method: 'DELETE',
    });
    return response;
  },

  deleteEmergencyContact: async (verificationId, contactId) => {
    const response = await apiRequest(`/verifications/${verificationId}/emergency/${contactId}`, {
      method: 'DELETE',
    });
    return response;
  },

  deleteDocument: async (documentId) => {
    const response = await apiRequest(`/verifications/documents/${documentId}`, {
      method: 'DELETE',
    });
    return response;
  },
};

