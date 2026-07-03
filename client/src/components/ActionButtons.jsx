import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Utensils, Gamepad2, Sparkles, Moon, Stethoscope, Target } from 'lucide-react';
import { usePetActions } from '../hooks/usePetActions.js';
import { setActiveModal } from '../store/uiSlice.js';

export const ActionButtons = () => {
  const dispatch = useDispatch();
  const { pet, cooldownUntil } = useSelector((state) => state.pet);
  const { feed, play, clean, sleep, heal } = usePetActions();

  const [remainingCooldown, setRemainingCooldown] = useState(0);
  const [showFeedMenu, setShowFeedMenu] = useState(false);
  const [showPlayMenu, setShowPlayMenu] = useState(false);

  // Cooldown countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setRemainingCooldown(remaining);
    }, 200);

    return () => clearInterval(timer);
  }, [cooldownUntil]);

  if (!pet) return null;

  const isDead = !pet.isAlive;
  const isSleeping = pet.isSleeping;
  const isDisabled = isDead || remainingCooldown > 0;

  return (
    <div className="w-full glass-panel p-5 rounded-3xl space-y-4 shadow-xl">
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-pixel text-slate-400 uppercase tracking-wider">
          Care Actions
        </h3>
        {remainingCooldown > 0 && (
          <span className="text-xs font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full animate-pulse">
            Cooldown: {remainingCooldown}s
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* FEED BUTTON */}
        <div className="relative">
          <button
            disabled={isDisabled || isSleeping}
            onClick={() => {
              setShowFeedMenu(!showFeedMenu);
              setShowPlayMenu(false);
            }}
            className="w-full flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-b from-orange-500/20 to-amber-600/20 border border-orange-500/30 hover:border-orange-400 text-orange-300 hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100"
          >
            <Utensils size={22} className="mb-1" />
            <span className="text-xs font-pixel">Feed</span>
          </button>

          {/* Submenu for Food Types */}
          {showFeedMenu && !isDisabled && !isSleeping && (
            <div className="absolute bottom-full mb-2 left-0 w-44 glass-panel-glow p-2 rounded-xl z-30 shadow-2xl space-y-1">
              <button
                onClick={() => { feed('regular'); setShowFeedMenu(false); }}
                className="w-full text-left text-xs p-2 hover:bg-orange-500/20 rounded-lg text-slate-200"
              >
                🍱 Regular (+15 Hunger)
              </button>
              <button
                onClick={() => { feed('premium'); setShowFeedMenu(false); }}
                className="w-full text-left text-xs p-2 hover:bg-orange-500/20 rounded-lg text-slate-200"
              >
                🍖 Premium (+25 Hunger)
              </button>
              <button
                onClick={() => { feed('treat'); setShowFeedMenu(false); }}
                className="w-full text-left text-xs p-2 hover:bg-orange-500/20 rounded-lg text-slate-200"
              >
                🍬 Treat (+5 Hunger, +20 Happy)
              </button>
            </div>
          )}
        </div>

        {/* PLAY BUTTON */}
        <div className="relative">
          <button
            disabled={isDisabled || isSleeping}
            onClick={() => {
              setShowPlayMenu(!showPlayMenu);
              setShowFeedMenu(false);
            }}
            className="w-full flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-b from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 hover:border-yellow-400 text-yellow-300 hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100"
          >
            <Gamepad2 size={22} className="mb-1" />
            <span className="text-xs font-pixel">Play</span>
          </button>

          {/* Submenu for Play Types */}
          {showPlayMenu && !isDisabled && !isSleeping && (
            <div className="absolute bottom-full mb-2 left-0 w-48 glass-panel-glow p-2 rounded-xl z-30 shadow-2xl space-y-1">
              <button
                onClick={() => { play('fetch'); setShowPlayMenu(false); }}
                className="w-full text-left text-xs p-2 hover:bg-yellow-500/20 rounded-lg text-slate-200"
              >
                ⚽ Fetch (+20 Happy)
              </button>
              <button
                onClick={() => { play('tug-of-war'); setShowPlayMenu(false); }}
                className="w-full text-left text-xs p-2 hover:bg-yellow-500/20 rounded-lg text-slate-200"
              >
                🪢 Tug-of-war (+25 Happy)
              </button>
              <button
                onClick={() => { play('puzzle'); setShowPlayMenu(false); }}
                className="w-full text-left text-xs p-2 hover:bg-yellow-500/20 rounded-lg text-slate-200"
              >
                🧩 Puzzle (+30 Happy, +XP)
              </button>
              <button
                onClick={() => {
                  setShowPlayMenu(false);
                  dispatch(setActiveModal('minigame'));
                }}
                className="w-full text-left text-xs p-2 bg-gradient-to-r from-purple-500/30 to-pink-500/30 hover:from-purple-500/50 hover:to-pink-500/50 rounded-lg text-amber-300 font-bold flex items-center gap-1"
              >
                <Target size={14} /> Minigame (Play Target Clicker!)
              </button>
            </div>
          )}
        </div>

        {/* CLEAN BUTTON */}
        <button
          disabled={isDisabled || isSleeping}
          onClick={() => clean()}
          className="flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-b from-teal-500/20 to-emerald-600/20 border border-teal-500/30 hover:border-teal-400 text-teal-300 hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100"
        >
          <Sparkles size={22} className="mb-1" />
          <span className="text-xs font-pixel">Clean</span>
        </button>

        {/* SLEEP BUTTON */}
        <button
          disabled={isDisabled}
          onClick={() => sleep()}
          className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all disabled:opacity-40 disabled:hover:scale-100 ${
            isSleeping
              ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 animate-pulse'
              : 'bg-gradient-to-b from-cyan-500/20 to-blue-600/20 border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:scale-105 active:scale-95'
          }`}
        >
          <Moon size={22} className="mb-1" />
          <span className="text-xs font-pixel">{isSleeping ? 'Wake Up' : 'Sleep'}</span>
        </button>

        {/* MEDICATE BUTTON */}
        <button
          disabled={isDisabled}
          onClick={() => heal()}
          className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-b from-red-500/20 to-rose-600/20 border border-red-500/30 hover:border-red-400 text-red-300 hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100"
        >
          <Stethoscope size={22} className="mb-1" />
          <span className="text-xs font-pixel">Heal</span>
        </button>
      </div>
    </div>
  );
};
