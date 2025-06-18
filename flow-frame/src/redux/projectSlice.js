import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Optional: Use .env base URL if provided (for Vite or CRA)
const BASE_URL = 'http://localhost:8000';

// =================== THUNKS ===================

export const fetchProjectData = createAsyncThunk('project/fetchData', async () => {
  const projectId = '68521d03856bd21cdfe21511'; // got the ID from MongoCompass
  const res = await axios.get(`${BASE_URL}/api/project/${projectId}`);
  return res.data;

});

// export const updateProjectData = createAsyncThunk('project/updateData', async (data) => {
//   await axios.post(`${BASE_URL}/api/project/update`, data);
//   return data;
// });

export const createFeature = createAsyncThunk('features/create', async (featureData) => {
  await axios.post(`${BASE_URL}/api/features`, featureData);
  return featureData;
});

export const createTask = createAsyncThunk('tasks/create', async (taskData) => {
  const res =  await axios.post(`${BASE_URL}/api/tasks`, taskData);
  return res.data;
});

export const updateTask = createAsyncThunk('tasks/update', async (task) => {
  const res = await axios.put(`${BASE_URL}/api/tasks/${task._id}`, task);
  return res.data; // return the updated task from backend
});

export const deleteTask = createAsyncThunk('tasks/delete', async (taskId) => {
  await axios.delete(`${BASE_URL}/api/tasks/${taskId}`);
  return taskId;
});


// =================== SLICE ===================

const projectSlice = createSlice({
  name: 'project',
  initialState: {
    data: {
      sprints: {},
      features: {},
      tasks: {},
    },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      // ----- PROJECT FETCH/UPDATE -----
      .addCase(fetchProjectData.fulfilled, (state, action) => {
        // state.data.sprints = action.payload.sprints;
        // state.data.features = action.payload.features;
        // state.data.tasks = action.payload.tasks;
          const project = action.payload;

          state.data.sprints = {};
          state.data.features = {};
          state.data.tasks = {};

          for (const sprint of project.sprintIds) {
            state.data.sprints[sprint._id] = sprint;
          }

          for (const feature of project.featureIds) {
            state.data.features[feature._id] = feature;
          }

          for (const task of project.taskIds) {
            state.data.tasks[task._id] = task;
          }

          console.log("state is: ",state);



      })
      // .addCase(updateProjectData.fulfilled, (state, action) => {
      //   state.data.sprints = action.payload.sprints;
      //   state.data.features = action.payload.features;
      //   state.data.tasks = action.payload.tasks;
      // })

      // ----- CREATE FEATURE -----
      .addCase(createFeature.fulfilled, (state, action) => {
          const feature = action.payload;
         state.data.features[feature.id] = feature;
      })

      // ----- CREATE TASK -----
      .addCase(createTask.fulfilled, (state, action) => {
             const task = action.payload;
          const { _id, featureId } = task;

        state.data.tasks[_id] = task;

        if (state.data.features[featureId]) {
          state.data.features[featureId].taskIds.push(_id);
        } else {
          console.error(' Feature not found in Redux store for ID:', featureId);
          // Don't throw error — this might crash app; just warn
        }

      })

          // ----- UPDATE TASK -----
    .addCase(updateTask.fulfilled, (state, action) => {
      const updatedTask = action.payload;
      const { _id, featureId } = updatedTask;

      const oldTask = state.data.tasks[_id];
      const oldFeatureId = oldTask?.featureId;

      // 1. Update the task itself
      state.data.tasks[_id] = updatedTask;

      // 2. If the featureId has changed, update feature taskIds arrays
      if (featureId !== oldFeatureId) {
        // Remove from old feature
        if (oldFeatureId && state.data.features[oldFeatureId]) {
          state.data.features[oldFeatureId].taskIds = state.data.features[oldFeatureId].taskIds.filter(
            (tid) => tid !== _id
          );
        }

        // Add to new feature
        if (state.data.features[featureId]) {
          state.data.features[featureId].taskIds.push(_id);
        } else {
          console.warn(`Feature with id ${featureId} not found in Redux store (may be fresh or unfetched)`);
          // Do NOT throw — may crash app
        }
      }
    })



      // ----- DELETE TASK -----
      .addCase(deleteTask.fulfilled, (state, action) => {
      const taskId = action.payload;

      // 1. Get the task before deleting (to access featureId)
      const taskToDelete = state.data.tasks[taskId];
      const featureId = taskToDelete?.featureId;

      // 2. Remove task from tasks map
      delete state.data.tasks[taskId];

      // 3. Remove task ID from the parent feature
      if (featureId && state.data.features[featureId]) {
        state.data.features[featureId].taskIds = state.data.features[featureId].taskIds.filter(tid => tid !== taskId);
      }
    });

  },
});

export default projectSlice.reducer;
