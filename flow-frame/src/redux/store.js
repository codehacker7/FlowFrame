import { configureStore } from '@reduxjs/toolkit';
import projectReducer from './projectSlice'; // this is the unified slice you posted

const store = configureStore({
  reducer: {
    project: projectReducer, // everything under project.data
  },
});

export default store;
