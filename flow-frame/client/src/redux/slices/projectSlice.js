import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from "@/api/axios";

// =================== THUNKS ===================

export const fetchProjectData = createAsyncThunk('project/fetchData', async () => {
  const res = await axios.get('/project');
  return res.data; // should contain { sprints, features, tasks }
});

// export const updateProjectData = createAsyncThunk('project/updateData', async (data) => {
//   await axios.post(`${BASE_URL}/api/project/update`, data);
//   return data;
// });

export const createFeature = createAsyncThunk('features/create', async (featureData) => {
  await axios.post('/features', featureData);
  return featureData; // return the same data we sent
});

export const createTask = createAsyncThunk('tasks/create', async (taskData) => {
  await axios.post('/tasks', taskData); // just fire-and-forget
  return taskData; // return exactly what you sent
});

export const updateTask = createAsyncThunk('tasks/update', async (task) => {
  await axios.put(`/tasks/${task.id}`, task);
  return task;
});

export const deleteTask = createAsyncThunk('tasks/delete', async (taskId) => {
  await axios.delete(`/tasks/${taskId}`);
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
        state.data.sprints = action.payload.sprints;
        state.data.features = action.payload.features;
        state.data.tasks = action.payload.tasks;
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
            const { id, featureId } = task;

            state.data.tasks[task.id] = task;

            if (state.data.features[featureId]) {
                 state.data.features[featureId].taskIds.push(id);
          } else {
               throw new Error(`Feature with id ${featureId} not found`);
          }
      })

       // ----- UPDATE TASK -----
      .addCase(updateTask.fulfilled, (state, action) => {
        const updatedTask = action.payload;
        const { id, featureId } = updatedTask;

        const oldTask = state.data.tasks[id];
        const oldFeatureId = oldTask?.featureId;

        // 1. Update task content
        state.data.tasks[id] = updatedTask;


        // 2. If feature ID changed, move task ID
        if (featureId !== oldFeatureId) {
          // Remove from old feature
          if (oldFeatureId && state.data.features[oldFeatureId]) {
            state.data.features[oldFeatureId].taskIds = state.data.features[oldFeatureId].taskIds.filter(tid => tid !== id);
          }

          // Add to new feature
          if (state.data.features[featureId]) {
            state.data.features[featureId].taskIds.push(id);
          } else {
            throw new Error(`Feature with id ${featureId} not found`);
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
