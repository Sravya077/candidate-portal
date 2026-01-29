import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  courses: [],
  webinars: [],
  podcasts: [],
  events: [],
  enrolledItems: [],
  isLoading: false,
  error: null,
  filters: {
    category: [],
    level: [],
    language: [],
    status: [],
    priceRange: [],
  },
};

const learnSlice = createSlice({
  name: 'learn',
  initialState,
  reducers: {
    setCourses: (state, action) => {
      state.courses = action.payload;
    },
    setWebinars: (state, action) => {
      state.webinars = action.payload;
    },
    setPodcasts: (state, action) => {
      state.podcasts = action.payload;
    },
    setEvents: (state, action) => {
      state.events = action.payload;
    },
    setEnrolledItems: (state, action) => {
      state.enrolledItems = action.payload;
    },
    addEnrolledItem: (state, action) => {
      if (!state.enrolledItems.find(item => item.id === action.payload.id)) {
        state.enrolledItems.push(action.payload);
      }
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

export const { setCourses, setWebinars, setPodcasts, setEvents, setEnrolledItems, addEnrolledItem, setFilters, setLoading, setError } = learnSlice.actions;
export default learnSlice.reducer;

