import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';


export const fetchProjectData = createAsyncThunk('project/fetchData', async () => {
  const response = await axios.get('/project');
  return response.data;
});

export const updateProjectData = createAsyncThunk('project/updateData', async (data) => {
  const response = await axios.post('/project/update', data);
  return response.data;
});

const sprintSlice = createSlice({
  name: 'sprints',
  initialState: {},
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchProjectData.fulfilled, (state, action) => {
      return action.payload.sprints;
    });
    builder.addCase(updateProjectData.fulfilled, (state, action) => {
      return action.payload.sprints;
    });
  },
});

export default sprintSlice.reducer;
