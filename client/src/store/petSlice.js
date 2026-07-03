import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  pet: null,
  mood: { status: 'happy', emoji: '😊', message: 'I feel great!' },
  history: [],
  warnings: [],
  loading: false,
  error: null,
  cooldownUntil: 0, // 5s action cooldown
};

const petSlice = createSlice({
  name: 'pet',
  initialState,
  reducers: {
    setPetData: (state, action) => {
      state.pet = action.payload.pet;
      if (action.payload.mood) state.mood = action.payload.mood;
      if (action.payload.warnings) state.warnings = action.payload.warnings;
      state.loading = false;
      state.error = null;
    },
    setHistory: (state, action) => {
      state.history = action.payload;
    },
    addHistoryEntry: (state, action) => {
      state.history = [action.payload, ...state.history.slice(0, 19)];
    },
    setPetStatsOptimistic: (state, action) => {
      if (state.pet && state.pet.stats) {
        state.pet.stats = { ...state.pet.stats, ...action.payload };
      }
    },
    setPetLoading: (state, action) => {
      state.loading = action.payload;
    },
    setPetError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setCooldown: (state, action) => {
      state.cooldownUntil = action.payload;
    },
  },
});

export const {
  setPetData,
  setHistory,
  addHistoryEntry,
  setPetStatsOptimistic,
  setPetLoading,
  setPetError,
  setCooldown,
} = petSlice.actions;

export default petSlice.reducer;
