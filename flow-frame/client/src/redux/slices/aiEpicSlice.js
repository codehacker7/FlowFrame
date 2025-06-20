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

    updateTaskById: (state, action) => {
      const { id, updates } = action.payload;
      const task = state.data?.tasks?.[id];
      if (!task) return;

      const oldFeatureId = task.featureId;
      const newFeatureId = updates.featureId;
      const oldSprintId = task.sprintId;

      // If the new feature does not exist, create it
      if (!state.data.features[newFeatureId]) {
        const newSprintId = updates.sprintId || oldSprintId || '1';
        state.data.features[newFeatureId] = {
          id: newFeatureId,
          title: updates.featureTitle,
          description: updates.featureDescription,
          priority: updates.featurePriority,
          sprintId: newSprintId,
          taskIds: [id],
        };

        // Add new feature to the corresponding sprint's featureIds
        const sprint = state.data.sprints?.[newSprintId];
        if (sprint && !sprint.featureIds.includes(newFeatureId)) {
          sprint.featureIds.push(newFeatureId);
        }
      }

      // Update the task
      state.data.tasks[id] = {
        ...task,
        ...updates,
        featureId: newFeatureId,
      };

      // If the feature changed
      if (newFeatureId !== oldFeatureId) {
        const oldFeature = state.data.features?.[oldFeatureId];
        const newFeature = state.data.features?.[newFeatureId];

        // Remove task from old feature
        if (oldFeature) {
          oldFeature.taskIds = oldFeature.taskIds.filter(tid => tid !== id);

          // If old feature is now empty, delete it and remove from sprint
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

        // Add task to new feature
        if (newFeature && !newFeature.taskIds.includes(id)) {
          newFeature.taskIds.push(id);
        }
      }
    },

    deleteTaskById: (state, action) => {
      console.log(action.payload);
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

      console.log(action.payload);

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
} = aiEpicSlice.actions;
