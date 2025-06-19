import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from "@/api/axios";

// Async thunk to GET AI-generated epics from /api/epics/dummy
export const fetchAIEpic = createAsyncThunk(
  'aiEpic/fetchAIEpic',
  async () => {
    const response = await axios.get('/api/epics/dummy'); 
    return response.data;
  }
);

const aiEpicSlice = createSlice({
  name: 'aiEpic',
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {},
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
