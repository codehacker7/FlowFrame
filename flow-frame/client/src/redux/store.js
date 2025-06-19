import { configureStore } from '@reduxjs/toolkit';
import projectReducer from './slices/projectSlice'; 
import aiEpicReducer from "./slices/aiEpicSlice"

const store = configureStore({
  reducer: {
    project: projectReducer, 
    aiEpic: aiEpicReducer,
  },
});

export default store;
