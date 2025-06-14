import { configureStore } from '@reduxjs/toolkit';
import sprintReducer from './slices/sprintSlice';
import featureReducer from './slices/featureSlice';
import taskReducer from './slices/taskSlice';

const store = configureStore({
  reducer: {
    sprints: sprintReducer,
    features: featureReducer,
    tasks: taskReducer,
  },
});

export default store;
