import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Post, FavoriteState } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

const initialState: FavoriteState = {
  favorites: [],
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    setFavorites: (state, action: PayloadAction<Post[]>) => {
      state.favorites = action.payload;
    },
    addFavorite: (state, action: PayloadAction<Post>) => {
      const existingIndex = state.favorites.findIndex(
        item => item.id === action.payload.id
      );
      if (existingIndex === -1) {
        state.favorites.push({ ...action.payload, isFavorite: true });
      }
    },
    removeFavorite: (state, action: PayloadAction<number>) => {
      state.favorites = state.favorites.filter(
        item => item.id !== action.payload
      );
    },
    toggleFavorite: (state, action: PayloadAction<Post>) => {
      const existingIndex = state.favorites.findIndex(
        item => item.id === action.payload.id
      );
      if (existingIndex === -1) {
        state.favorites.push({ ...action.payload, isFavorite: true });
      } else {
        state.favorites.splice(existingIndex, 1);
      }
    },
  },
});

export const { setFavorites, addFavorite, removeFavorite, toggleFavorite } =
  favoritesSlice.actions;
export default favoritesSlice.reducer;