import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '@/api/axios';

// Async thunk to GET AI-generated epics from /api/epics/dummy
export const fetchAIEpic = createAsyncThunk('aiEpic/fetchAIEpic', async () => {
  const response = await axios.get('/api/epics/dummy');
  return response.data;
});

const aiEpicSlice = createSlice({
  name: 'aiEpic',
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    updateFeatureById: (state, action) => {
      const { id, updates } = action.payload;
      if (state.data?.features?.[id]) {
        state.data.features[id] = {
          ...state.data.features[id],
          ...updates,
        };
      }
    },

    addTask: (state, action) => {
      const rawTask = action.payload;
      const { id, featureId, sprintId } = rawTask;

      if (!state.data || !id || !featureId || !sprintId) return;

      // --- Clean task ---
      const {
        featureTitle,
        featureDescription,
        featurePriority,
        createdAt,
        ...cleanedTask
      } = rawTask;

      // Add default status if not provided
      cleanedTask.status = cleanedTask.status || 'todo';

      // --- Add the task ---
      state.data.tasks[id] = cleanedTask;

      // --- Ensure feature exists ---
      if (!state.data.features[featureId]) {
        state.data.features[featureId] = {
          id: featureId,
          title: featureTitle || 'Untitled Feature',
          description: featureDescription || '',
          priority: featurePriority || 'medium',
          sprintId: sprintId,
          taskIds: [],
        };
      }

      const feature = state.data.features[featureId];
      if (!feature.taskIds.includes(id)) {
        feature.taskIds.push(id);
      }

      // --- Ensure sprint contains the feature ---
      const sprint = state.data.sprints?.[sprintId];
      if (sprint && !sprint.featureIds.includes(featureId)) {
        sprint.featureIds.push(featureId);
      }
    },

    updateTaskById: (state, action) => {
      const { id, updates } = action.payload;
      const task = state.data?.tasks?.[id];
      if (!task) return;

      const oldFeatureId = task.featureId;
      const oldSprintId = task.sprintId;
      const newFeatureId = updates.featureId;
      const newSprintId = updates.sprintId || oldSprintId;

      // Ensure the new feature exists
      const newFeature = state.data.features?.[newFeatureId];
      if (!newFeature) return;

      // --- Update the task ---
      state.data.tasks[id] = {
        ...task,
        ...updates,
        featureId: newFeatureId,
        sprintId: newSprintId,
      };

      // --- Add taskId to new feature ---
      if (!newFeature.taskIds.includes(id)) {
        newFeature.taskIds.push(id);
      }

      // --- Add featureId to the task’s current sprint if not present ---
      const newSprint = state.data.sprints?.[newSprintId];
      if (newSprint && !newSprint.featureIds.includes(newFeatureId)) {
        newSprint.featureIds.push(newFeatureId);
      }

      // --- Remove taskId from old feature ---
      const oldFeature = state.data.features?.[oldFeatureId];
      if (oldFeature) {
        oldFeature.taskIds = oldFeature.taskIds.filter(tid => tid !== id);

        // If old feature is now empty
        if (oldFeature.taskIds.length === 0) {
          delete state.data.features[oldFeatureId];

          const oldSprint = state.data.sprints?.[oldSprintId];
          if (oldSprint) {
            oldSprint.featureIds = oldSprint.featureIds.filter(
              fid => fid !== oldFeatureId
            );
          }
        }
      }
    },

    deleteTaskById: (state, action) => {
      const taskId = action.payload;
      const task = state.data?.tasks?.[taskId];
      if (!task) return;

      const { featureId, sprintId } = task;

      // Remove task from feature's task list
      const feature = state.data.features?.[featureId];
      if (feature) {
        feature.taskIds = feature.taskIds.filter(id => id !== taskId);

        // If feature is now empty, remove it from sprint and delete it
        if (feature.taskIds.length === 0) {
          delete state.data.features[featureId];

          const sprint = state.data.sprints?.[sprintId];
          if (sprint) {
            sprint.featureIds = sprint.featureIds.filter(
              fid => fid !== featureId
            );
          }
        }
      }

      // Finally delete the task
      delete state.data.tasks[taskId];
    },
    deleteFeatureById: (state, action) => {
      const { featureId, sprintId } = action.payload;

      const feature = state.data?.features?.[featureId];
      if (!feature || feature.sprintId !== sprintId) return;

      // Delete all tasks under this feature that belong to this sprint
      feature.taskIds.forEach(taskId => {
        const task = state.data.tasks?.[taskId];
        if (task && task.sprintId === sprintId) {
          delete state.data.tasks[taskId];
        }
      });

      // Delete the feature itself
      delete state.data.features[featureId];

      // Remove the feature from the sprint's featureIds
      const sprint = state.data.sprints?.[sprintId];
      if (sprint) {
        sprint.featureIds = sprint.featureIds.filter(fid => fid !== featureId);
      }
    },
  },

  extraReducers: builder => {
    builder
      .addCase(fetchAIEpic.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAIEpic.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchAIEpic.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default aiEpicSlice.reducer;
export const {
  updateFeatureById,
  updateTaskById,
  deleteFeatureById,
  deleteTaskById,
  addTask,
} = aiEpicSlice.actions;
