import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  verificationStatus: {
    status: 'not_started',
    sections: {
      identification: 'incomplete',
      personal: 'incomplete',
      educational: 'incomplete',
      experience: 'incomplete',
      emergency: 'incomplete',
      criminal: 'incomplete',
    },
    digitalCVUsername: null,
  },
  documents: [],
  isLoading: false,
  error: null,
};

const verificationSlice = createSlice({
  name: 'verification',
  initialState,
  reducers: {
    setVerificationStatus: (state, action) => {
      state.verificationStatus = { ...state.verificationStatus, ...action.payload };
    },
    updateSectionStatus: (state, action) => {
      const { section, status } = action.payload;
      state.verificationStatus.sections[section] = status;
    },
    setDocuments: (state, action) => {
      state.documents = action.payload;
    },
    addDocument: (state, action) => {
      state.documents.push(action.payload);
    },
    removeDocument: (state, action) => {
      state.documents = state.documents.filter(doc => doc.id !== action.payload);
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setVerificationStatus, updateSectionStatus, setDocuments, addDocument, removeDocument, setLoading, setError } = verificationSlice.actions;
export default verificationSlice.reducer;

