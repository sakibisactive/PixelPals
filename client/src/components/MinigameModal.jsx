import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Target, Trophy, Clock, X } from 'lucide-react';
import { usePetActions } from '../hooks/usePetActions.js';
import { updateCoins } from '../store/userSlice.js';
import { setActiveModal, addNotification } from '../store/uiSlice.js';
import { soundFX } from '../services/audioService.js';

export const MinigameModal = () => {
  const dispatch = useDispatch();
  const { pet } = useSelector((state) => state.pet);
  const { play } = usePetActions();

  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isPlaying, setIsPlaying] = useState(false);
  const [targetPos, setTargetPos] = useState({ top: '40%', left: '50%' });

  const moveTarget = () => {
    const top = Math.floor(Math.random() * 70 + 15) + '%';
    const left = Math.floor(Math.random() * 70 + 15) + '%';
    setTargetPos({ top, left });
  };

  const handleStartGame = () => {
    setScore(0);
    setTimeLeft(15);
    setIsPlaying(true);
    moveTarget();
  };

  const handleTargetClick = () => {
    if (!isPlaying) return;
    soundFX.playTone(800 + score * 50, 'sine', 0.05);
    setScore((s) => s + 1);
    moveTarget();
  };

  // Game timer countdown
  useEffect(() => {
    if (!isPlaying) return;

    if (timeLeft <= 0) {
      setIsPlaying(false);
      const coinsEarned = Math.floor(score * 2.5);
      dispatch(updateCoins(coinsEarned));

      // Trigger play action with minigame score reward
      play('minigame', score);

      dispatch(
        addNotification({
          message: `🎯 Minigame Complete! Score: ${score} | Earned +${coinsEarned} Coins!`,
          type: 'success',
        })
      );
      return;
    }

    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft, score, dispatch]);

  return (
    <div className="relative w-full max-w-lg glass-panel-glow p-6 rounded-3xl mx-auto my-4 space-y-4">
      <div className="flex justify-between items-center border-b border-indigo-500/30 pb-3">
        <div className="flex items-center gap-2">
          <Target size={20} className="text-purple-400" />
          <h3 className="text-sm font-pixel text-slate-100">Target Clicker Minigame</h3>
        </div>
        <button
          onClick={() => dispatch(setActiveModal(null))}
          className="text-slate-400 hover:text-slate-200"
        >
          <X size={18} />
        </button>
      </div>

      {!isPlaying ? (
        <div className="text-center py-6 space-y-4">
          <div className="text-5xl animate-bounce">🎯</div>
          <p className="text-xs text-slate-300 font-sans max-w-sm mx-auto">
            Click as many moving targets as you can in 15 seconds to boost {pet?.petName}'s happiness and earn virtual coins!
          </p>
          <button
            onClick={handleStartGame}
            className="py-3 px-8 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-pixel text-xs rounded-xl shadow-lg hover:scale-105 transition-all"
          >
            Start Minigame!
          </button>
        </div>
      ) : (
        <div className="relative h-64 bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden select-none">
          {/* HUD Header */}
          <div className="absolute top-3 left-4 right-4 flex justify-between text-xs font-pixel text-slate-300 z-10 pointer-events-none">
            <span className="flex items-center gap-1 text-purple-400">
              <Trophy size={14} /> Score: {score}
            </span>
            <span className="flex items-center gap-1 text-cyan-400">
              <Clock size={14} /> Time: {timeLeft}s
            </span>
          </div>

          {/* Moving Target Button */}
          <button
            onClick={handleTargetClick}
            style={{ top: targetPos.top, left: targetPos.left }}
            className="absolute -translate-x-1/2 -translate-y-1/2 p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white shadow-[0_0_15px_rgba(168,85,247,0.8)] hover:scale-125 transition-transform active:scale-95"
          >
            🎯
          </button>
        </div>
      )}
    </div>
  );
};
