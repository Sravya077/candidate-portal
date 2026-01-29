import { createSlice } from '@reduxjs/toolkit';
import { removeAccessToken } from '../../../../utils/csrf.js';

const initialState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  profileCompleted: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
      state.profileCompleted = action.payload.profileCompleted || false;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.profileCompleted = false;
      removeAccessToken();
    },
    setProfileCompleted: (state, action) => {
      state.profileCompleted = action.payload;
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    },
  },
});

export const { clearError, setCredentials, clearCredentials, setProfileCompleted, updateUser } = authSlice.actions;
export default authSlice.reducer;

