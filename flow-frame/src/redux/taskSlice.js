import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchProjectData, updateProjectData } from './sprintSlice';
import axios from 'axios';

export const createTask = createAsyncThunk('tasks/create', async (taskData) => {
  const response = await axios.post('/tasks', taskData);
  return response.data;
});

export const updateTask = createAsyncThunk('tasks/update', async ({ taskId, taskData }) => {
  const response = await axios.put(`/tasks/${taskId}`, taskData);
  return response.data;
});

export const deleteTask = createAsyncThunk('tasks/delete', async (taskId) => {
  await axios.delete(`/tasks/${taskId}`);
  return taskId;
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {},
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjectData.fulfilled, (state, action) => {
        return action.payload.tasks;
      })
      .addCase(updateProjectData.fulfilled, (state, action) => {
        return action.payload.tasks;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state[action.payload.id] = action.payload;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state[action.payload.id] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        delete state[action.payload];
      });
  },
});

export default taskSlice.reducer;
