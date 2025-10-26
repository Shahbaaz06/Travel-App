import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { Post, SearchState } from '../types';
import axios from 'axios';

export const searchPosts = createAsyncThunk(
  'search/searchPosts',
  async (query: string): Promise<Post[]> => {
    const response = await axios.get(
      `https://dummyjson.com/posts/search?q=${query}`
    );
    return response.data.posts;
  }
);

const initialState: SearchState = {
  query: '',
  results: [],
  loading: false,
  error: null,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery: (state, action: PayloadAction<string>) => {
      state.query = action.payload;
    },
    clearResults: (state) => {
      state.results = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.results = action.payload;
      })
      .addCase(searchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Something went wrong';
      });
  },
});

export const { setQuery, clearResults } = searchSlice.actions;
export default searchSlice.reducer;