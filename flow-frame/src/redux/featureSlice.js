import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchProjectData, updateProjectData } from './sprintSlice';
import axios from 'axios';

export const createFeature = createAsyncThunk('features/create', async (featureData) => {
  const response = await axios.post('/features', featureData);
  return response.data;
});

const featureSlice = createSlice({
  name: 'features',
  initialState: {},
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchProjectData.fulfilled, (state, action) => {
      return action.payload.features;
    });
    builder.addCase(updateProjectData.fulfilled, (state, action) => {
      return action.payload.features;
    });
    builder.addCase(createFeature.fulfilled, (state, action) => {
      state[action.payload.id] = action.payload;
    });
  },
});

export default featureSlice.reducer;
