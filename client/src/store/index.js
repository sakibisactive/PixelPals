import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import petReducer from './petSlice.js';
import userReducer from './userSlice.js';
import uiReducer from './uiSlice.js';

const rootReducer = combineReducers({
  pet: petReducer,
  user: userReducer,
  ui: uiReducer,
});

const persistConfig = {
  key: 'pixelpals_root_v1',
  storage,
  whitelist: ['user'], // persist user auth & inventory in localStorage
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
