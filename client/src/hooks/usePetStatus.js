import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api.js';
import { setPetData, setHistory, setPetError } from '../store/petSlice.js';
import { addNotification } from '../store/uiSlice.js';

export const usePetStatus = (petId) => {
  const dispatch = useDispatch();
  const { pet, mood, history, warnings, loading, error } = useSelector((state) => state.pet);

  const fetchStatus = useCallback(async () => {
    if (!petId) return;
    try {
      const res = await api.get(`/pets/${petId}/status`);
      if (res.success) {
        dispatch(setPetData({ pet: res.pet, mood: res.mood, warnings: res.warnings }));

        // Check for stat warning triggers (< 40)
        res.warnings?.forEach((msg) => {
          dispatch(addNotification({ message: msg, type: 'warning' }));
        });
      }
    } catch (err) {
      dispatch(setPetError(err.message));
    }
  }, [petId, dispatch]);

  const fetchHistory = useCallback(async () => {
    if (!petId) return;
    try {
      const res = await api.get(`/pets/${petId}/history`);
      if (res.success) {
        dispatch(setHistory(res.history));
      }
    } catch (err) {
      console.error('History fetch error:', err.message);
    }
  }, [petId, dispatch]);

  // Sync polling every 10 seconds
  useEffect(() => {
    fetchStatus();
    fetchHistory();

    const interval = setInterval(() => {
      fetchStatus();
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchStatus, fetchHistory]);

  return { pet, mood, history, warnings, loading, error, refreshStatus: fetchStatus, refreshHistory: fetchHistory };
};
