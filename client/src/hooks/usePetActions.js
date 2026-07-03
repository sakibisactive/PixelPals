import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import confetti from 'canvas-confetti';
import api from '../services/api.js';
import { setPetData, addHistoryEntry, setCooldown, setPetStatsOptimistic } from '../store/petSlice.js';
import { addNotification } from '../store/uiSlice.js';
import { useInventoryItem } from '../store/userSlice.js';
import { soundFX } from '../services/audioService.js';

export const usePetActions = () => {
  const dispatch = useDispatch();
  const { pet, cooldownUntil } = useSelector((state) => state.pet);
  const { user } = useSelector((state) => state.user);

  const checkCooldown = useCallback(() => {
    const now = Date.now();
    if (now < cooldownUntil) {
      const remainingSecs = Math.ceil((cooldownUntil - now) / 1000);
      dispatch(addNotification({ message: `Please wait ${remainingSecs}s before next action!`, type: 'info' }));
      return false;
    }
    return true;
  }, [cooldownUntil, dispatch]);

  const startCooldown = useCallback(() => {
    dispatch(setCooldown(Date.now() + 5000)); // 5 second cooldown
  }, [dispatch]);

  const triggerLevelUp = (level) => {
    soundFX.playLevelUpSound();
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    dispatch(addNotification({ message: `🎉 Level Up! Your pet reached Level ${level}! (+5 Max Stats)`, type: 'success' }));
  };

  const handleAction = async (actionName, endpoint, payload = {}, soundFn) => {
    if (!pet || !pet.isAlive) {
      dispatch(addNotification({ message: 'Pet is deceased or unavailable.', type: 'error' }));
      return;
    }
    if (!checkCooldown()) return;

    soundFX.triggerHaptic();
    if (soundFn) soundFn();

    startCooldown();

    try {
      const res = await api.post(`/pets/${pet.petId}/${endpoint}`, { ...payload, userId: user?._id });
      if (res.success) {
        dispatch(setPetData({ pet: res.pet, mood: res.mood }));
        
        if (res.leveledUp) triggerLevelUp(res.pet.level);

        const summary = Object.entries(res.statChanges || {})
          .map(([k, v]) => `${k.toUpperCase()} ${v >= 0 ? '+' + v : v}`)
          .join(', ');
        
        dispatch(addNotification({ message: `${actionName} success: ${summary}`, type: 'success' }));
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    }
  };

  const feed = (foodType = 'regular') => {
    handleAction('Feeding', 'feed', { foodType }, () => soundFX.playFeedSound());
  };

  const play = (gameType = 'fetch', minigameScore = 0) => {
    handleAction('Playing', 'play', { gameType, minigameScore }, () => soundFX.playPlaySound());
  };

  const clean = () => {
    handleAction('Grooming', 'clean', {}, () => soundFX.playCleanSound());
  };

  const sleep = () => {
    handleAction('Resting', 'sleep', {}, () => soundFX.playSleepSound());
  };

  const heal = () => {
    if (user) dispatch(useInventoryItem('Medkit'));
    handleAction('Medical Care', 'heal', {}, () => soundFX.playHealSound());
  };

  return { feed, play, clean, sleep, heal, isCooldownActive: Date.now() < cooldownUntil };
};
