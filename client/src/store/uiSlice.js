import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  activeModal: null, // 'adoption', 'shop', 'graveyard', 'minigame', 'journal', 'admin', 'leaderboard'
  notifications: [],
  isMuted: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveModal: (state, action) => {
      state.activeModal = action.payload;
    },
    addNotification: (state, action) => {
      state.notifications.unshift({
        id: Date.now() + Math.random(),
        message: action.payload.message,
        type: action.payload.type || 'info', // info, warning, error, success
      });
      if (state.notifications.length > 5) state.notifications.pop();
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },
    toggleAudioMute: (state) => {
      state.isMuted = !state.isMuted;
    },
  },
});

export const { setActiveModal, addNotification, removeNotification, toggleAudioMute } = uiSlice.actions;
export default uiSlice.reducer;
