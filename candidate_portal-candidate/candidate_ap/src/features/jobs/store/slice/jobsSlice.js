import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  jobs: [],
  savedJobs: [],
  applications: [],
  isLoading: false,
  error: null,
  filters: {
    jobType: [],
    experience: [],
    location: [],
    workMode: [],
  },
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setJobs: (state, action) => {
      state.jobs = action.payload;
    },
    addSavedJob: (state, action) => {
      if (!state.savedJobs.find(job => job.id === action.payload.id)) {
        state.savedJobs.push(action.payload);
      }
    },
    removeSavedJob: (state, action) => {
      state.savedJobs = state.savedJobs.filter(job => job.id !== action.payload);
    },
    setApplications: (state, action) => {
      state.applications = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setJobs, addSavedJob, removeSavedJob, setApplications, setFilters, setLoading, setError } = jobsSlice.actions;
export default jobsSlice.reducer;

