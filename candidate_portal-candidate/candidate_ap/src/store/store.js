import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/store/slice/authSlice.js';
import jobsReducer from '../features/jobs/store/slice/jobsSlice.js';
import verificationReducer from '../features/verification/store/slice/verificationSlice.js';
import profileReducer from '../features/profile/store/slice/profileSlice.js';
import dashboardReducer from '../features/dashboard/store/slice/dashboardSlice.js';
import learnReducer from '../features/learn/store/slice/learnSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    verification: verificationReducer,
    profile: profileReducer,
    dashboard: dashboardReducer,
    learn: learnReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export default store;

