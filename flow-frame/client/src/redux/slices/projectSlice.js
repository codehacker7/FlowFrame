import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "@/api/axios.js";

// =================== THUNKS ===================

export const fetchProjectData = createAsyncThunk(
  "project/fetchData",
  async () => {
    const res = await axios.get(`/api/project`);
    return res.data;
  },
);

export const createProject = createAsyncThunk(
  "project/create",
  async ({ sprints, features, tasks }, thunkAPI) => {
    const { aiEpic } = thunkAPI.getState();

    const data = aiEpic?.data || {};
    const allSprints = data.sprints || {};
    const allFeatures = data.features || {};
    const allTasks = data.tasks || {};

    const formattedSprints = [...sprints].map(sprintId => {
      const sprint = allSprints[sprintId];
      return {
        title: sprint.title,
        description: sprint.description,
        featureIds: sprint.featureIds.filter(featureId => features.has(featureId))
      };
    });

    // Format features as object mapping
    const formattedFeatures = Object.fromEntries(
      [...features].map((id) => [id, allFeatures[id]])
    );

    // Format tasks as object mapping
    const formattedTasks = Object.fromEntries(
      [...tasks].map((id) => [id, allTasks[id]])
    );

    const payload = {
      name: "proj1",
      sprints: formattedSprints,
      features: formattedFeatures,
      tasks: formattedTasks,
    };
    
    console.log("Sending payload to backend:", payload);
    const res = await axios.post("/api/project", payload);
    console.log("Backend response:", res.data);
    return res.data;
  },
);

export const createFeature = createAsyncThunk(
  "features/create",
  async (featureData) => {
    const res = await axios.post(`/api/features`, featureData);
    return res.data;
  },
);

export const createTask = createAsyncThunk("tasks/create", async (taskData) => {
  const res = await axios.post(`/api/tasks`, taskData);
  return res.data;
});

export const updateTask = createAsyncThunk("tasks/update", async (task) => {
  const res = await axios.put(`/api/tasks/${task._id}`, task);
  return res.data; // return the updated task from backend
});

export const updateTaskStatus = createAsyncThunk(
  "tasks/updateStatus",
  async ({ id, status }, thunkAPI) => {
    const { project } = thunkAPI.getState();
    const task = project.data.tasks[id];
    
    if (!task) {
      throw new Error(`Task with id ${id} not found`);
    }

    // Send only the status update to the backend using PATCH
    const res = await axios.patch(`/api/tasks/${id}/status`, {
      status
    });
    
    return res.data;
  }
);

export const deleteTask = createAsyncThunk("tasks/delete", async (taskId) => {
  await axios.delete(`/api/tasks/${taskId}`);
  return taskId;
});

// =================== SLICE ===================

const projectSlice = createSlice({
  name: "project",
  initialState: {
    data: {
      sprints: {},
      features: {},
      tasks: {},
    },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      //----- FETCH PROJECT -----
      .addCase(fetchProjectData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectData.fulfilled, (state, action) => {
        state.loading = false;
        const raw = action.payload;
        console.log("raw is ", raw);

        state.data = {
          _id: raw._id,
          name: raw.name,
          sprints: Object.fromEntries(
            (raw.sprintIds || []).map((s) => [s._id, s]),
          ),
          features: Object.fromEntries(
            (raw.featureIds || []).map((f) => [f._id, f]),
          ),
          tasks: Object.fromEntries((raw.taskIds || []).map((t) => [t._id, t])),
        };
      })
      .addCase(fetchProjectData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // ----- CREATE PROJECT -----
      .addCase(createProject.fulfilled, (state, action) => {
        const raw = action.payload;
        console.log("raw is, ", raw);

        state.data = {
          _id: raw._id,
          name: raw.name,
          sprints: Object.fromEntries(
            (raw.sprintIds || []).map((s) => [s._id, s]),
          ),
          features: Object.fromEntries(
            (raw.featureIds || []).map((f) => [f._id, f]),
          ),
          tasks: Object.fromEntries((raw.taskIds || []).map((t) => [t._id, t])),
        };
      })

      // ----- CREATE FEATURE -----
      .addCase(createFeature.fulfilled, (state, action) => {
        const feature = action.payload;
        if (!state.data.features) {
          state.data.features = {};
        }
        state.data.features[feature._id] = feature;
      })

      // ----- CREATE TASK -----
      .addCase(createTask.fulfilled, (state, action) => {
        const task = action.payload;
        const { _id, featureId } = task;
        console.log("id is ", _id);
        // state.project.tasks[_id] = task;
        state.data.tasks[_id] = { _id, ...task };

        if (state.data.features[featureId]) {
          state.data.features[featureId].taskIds.push(_id);
        } else {
          console.error(" Feature not found in Redux store for ID:", featureId);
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
            state.data.features[oldFeatureId].taskIds = state.data.features[
              oldFeatureId
            ].taskIds.filter((tid) => tid !== _id);
          }

          // Add to new feature
          if (state.data.features[featureId]) {
            state.data.features[featureId].taskIds.push(_id);
          } else {
            console.warn(
              `Feature with id ${featureId} not found in Redux store (may be fresh or unfetched)`,
            );
            // Do NOT throw — may crash app
          }
        }
      })

      // ----- UPDATE TASK STATUS -----
      .addCase(updateTaskStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        state.loading = false;
        const updatedTask = action.payload;
        const { _id } = updatedTask;
        
        // Update the task with the response from backend
        if (state.data.tasks[_id]) {
          state.data.tasks[_id] = updatedTask;
        }
      })
      .addCase(updateTaskStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        console.error('Failed to update task status:', action.error.message);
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
          state.data.features[featureId].taskIds = state.data.features[
            featureId
          ].taskIds.filter((tid) => tid !== taskId);
        }
      });
  },
});

export default projectSlice.reducer;
