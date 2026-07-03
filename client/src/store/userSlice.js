import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  coins: 150,
  inventory: [
    { itemName: 'Delicious Treat', quantity: 3, category: 'food' },
    { itemName: 'Interactive Toy Ball', quantity: 1, category: 'toy' },
    { itemName: 'Emergency Medkit', quantity: 1, category: 'medicine' },
  ],
  achievements: [],
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setAuthUser: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token || state.token;
      state.isAuthenticated = true;
      if (action.payload.user?.coins !== undefined) state.coins = action.payload.user.coins;
      if (action.payload.user?.inventory) state.inventory = action.payload.user.inventory;
    },
    logoutUser: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    },
    updateCoins: (state, action) => {
      state.coins = Math.max(0, state.coins + action.payload);
    },
    useInventoryItem: (state, action) => {
      const name = action.payload;
      const item = state.inventory.find((i) => i.itemName === name);
      if (item && item.quantity > 0) {
        item.quantity -= 1;
        state.inventory = state.inventory.filter((i) => i.quantity > 0);
      }
    },
    addInventoryItem: (state, action) => {
      const { itemName, quantity = 1, category = 'food' } = action.payload;
      const existing = state.inventory.find((i) => i.itemName === itemName);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.inventory.push({ itemName, quantity, category });
      }
    },
  },
});

export const { setAuthUser, logoutUser, updateCoins, useInventoryItem, addInventoryItem } = userSlice.actions;
export default userSlice.reducer;
