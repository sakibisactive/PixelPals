import React from 'react';
import { motion } from 'framer-motion';

export const PetDisplay = ({ pet, mood }) => {
  if (!pet) return null;

  const { petName, petType, petColor, age, level, isAlive, isSleeping, stats, accessory } = pet;
  const isHungry = stats?.hunger < 30;
  const isSick = stats?.health < 30;

  // Custom Palette overrides if set
  const mainColor = petColor || '#6366f1';

  // Render accessories
  const renderAccessory = () => {
    if (!accessory || accessory === 'none') return null;
    if (accessory === 'hat') {
      return (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-2xl z-20 animate-bounce">
          🥳
        </div>
      );
    }
    if (accessory === 'shades') {
      return (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 text-xl z-20">
          🕶️
        </div>
      );
    }
    if (accessory === 'cape') {
      return (
        <div className="absolute top-8 -left-4 text-2xl z-0 -scale-x-100">
          🦸
        </div>
      );
    }
    return null;
  };

  // Render species-specific Pixel SVG Avatar
  const renderPixelAvatar = () => {
    if (!isAlive) {
      return (
        <div className="flex flex-col items-center justify-center">
          <div className="text-6xl animate-pulse mb-2">💀</div>
          <div className="bg-slate-800 border-2 border-slate-600 px-4 py-2 rounded text-xs text-slate-400 font-pixel text-center">
            R.I.P. {petName}
          </div>
        </div>
      );
    }

    // SVG Pixel Art definitions
    switch (petType) {
      case 'Cat':
        return (
          <svg width="120" height="120" viewBox="0 0 16 16" className="pixelated drop-shadow-[0_0_15px_rgba(245,158,11,0.4)]">
            {/* Ears */}
            <rect x="2" y="2" width="3" height="3" fill={mainColor} />
            <rect x="11" y="2" width="3" height="3" fill={mainColor} />
            <rect x="3" y="3" width="1" height="1" fill="#fbcfe8" />
            <rect x="12" y="3" width="1" height="1" fill="#fbcfe8" />
            {/* Head */}
            <rect x="3" y="4" width="10" height="7" fill={mainColor} />
            {/* Eyes */}
            {isSleeping ? (
              <>
                <rect x="4" y="6" width="3" height="1" fill="#0f172a" />
                <rect x="9" y="6" width="3" height="1" fill="#0f172a" />
              </>
            ) : (
              <>
                <rect x="4" y="6" width="2" height="2" fill="#ffffff" />
                <rect x="5" y="6" width="1" height="2" fill="#0f172a" />
                <rect x="10" y="6" width="2" height="2" fill="#ffffff" />
                <rect x="11" y="6" width="1" height="2" fill="#0f172a" />
              </>
            )}
            {/* Nose & Whiskers */}
            <rect x="7" y="8" width="2" height="1" fill="#f43f5e" />
            <rect x="1" y="8" width="2" height="1" fill="#94a3b8" />
            <rect x="13" y="8" width="2" height="1" fill="#94a3b8" />
            {/* Body */}
            <rect x="4" y="11" width="8" height="4" fill={mainColor} />
            {/* Tail */}
            <rect x="12" y="12" width="3" height="1" fill={mainColor} className="animate-pulse" />
          </svg>
        );

      case 'Dog':
        return (
          <svg width="120" height="120" viewBox="0 0 16 16" className="pixelated drop-shadow-[0_0_15px_rgba(139,92,246,0.4)]">
            {/* Floppy Ears */}
            <rect x="1" y="4" width="3" height="5" fill="#581c87" />
            <rect x="12" y="4" width="3" height="5" fill="#581c87" />
            {/* Head */}
            <rect x="3" y="3" width="10" height="8" fill={mainColor} />
            {/* Snout */}
            <rect x="5" y="7" width="6" height="4" fill="#fde047" />
            <rect x="7" y="7" width="2" height="2" fill="#0f172a" />
            {/* Eyes */}
            {isSleeping ? (
              <>
                <rect x="4" y="5" width="2" height="1" fill="#0f172a" />
                <rect x="10" y="5" width="2" height="1" fill="#0f172a" />
              </>
            ) : (
              <>
                <rect x="4" y="5" width="2" height="2" fill="#ffffff" />
                <rect x="4" y="5" width="1" height="1" fill="#0f172a" />
                <rect x="10" y="5" width="2" height="2" fill="#ffffff" />
                <rect x="10" y="5" width="1" height="1" fill="#0f172a" />
              </>
            )}
            {/* Tongue */}
            {!isSleeping && <rect x="7" y="10" width="2" height="2" fill="#f43f5e" />}
            {/* Body */}
            <rect x="4" y="11" width="8" height="4" fill={mainColor} />
          </svg>
        );

      case 'Dragon':
        return (
          <svg width="120" height="120" viewBox="0 0 16 16" className="pixelated drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
            {/* Horns */}
            <rect x="4" y="1" width="2" height="3" fill="#f59e0b" />
            <rect x="10" y="1" width="2" height="3" fill="#f59e0b" />
            {/* Wings */}
            <rect x="0" y="5" width="3" height="4" fill="#991b1b" className="animate-pulse" />
            <rect x="13" y="5" width="3" height="4" fill="#991b1b" className="animate-pulse" />
            {/* Head */}
            <rect x="3" y="3" width="10" height="8" fill={mainColor} />
            {/* Eyes */}
            {isSleeping ? (
              <>
                <rect x="4" y="6" width="3" height="1" fill="#0f172a" />
                <rect x="9" y="6" width="3" height="1" fill="#0f172a" />
              </>
            ) : (
              <>
                <rect x="5" y="5" width="2" height="2" fill="#fde047" />
                <rect x="6" y="5" width="1" height="2" fill="#0f172a" />
                <rect x="9" y="5" width="2" height="2" fill="#fde047" />
                <rect x="9" y="5" width="1" height="2" fill="#0f172a" />
              </>
            )}
            {/* Flame puff */}
            {!isSleeping && (
              <rect x="7" y="9" width="2" height="2" fill="#ef4444" className="animate-ping" />
            )}
            {/* Body */}
            <rect x="4" y="11" width="8" height="4" fill={mainColor} />
          </svg>
        );

      case 'Unicorn':
        return (
          <svg width="120" height="120" viewBox="0 0 16 16" className="pixelated drop-shadow-[0_0_15px_rgba(236,72,153,0.5)]">
            {/* Magic Horn */}
            <rect x="7" y="0" width="2" height="3" fill="#fde047" className="animate-pulse" />
            {/* Rainbow Mane */}
            <rect x="2" y="3" width="3" height="6" fill="#ec4899" />
            {/* Head */}
            <rect x="4" y="3" width="9" height="7" fill={mainColor} />
            {/* Eyes */}
            {isSleeping ? (
              <rect x="8" y="5" width="3" height="1" fill="#0f172a" />
            ) : (
              <>
                <rect x="8" y="5" width="2" height="2" fill="#ffffff" />
                <rect x="9" y="5" width="1" height="2" fill="#6366f1" />
              </>
            )}
            {/* Body */}
            <rect x="4" y="10" width="8" height="5" fill={mainColor} />
            <rect x="2" y="10" width="2" height="4" fill="#38bdf8" />
          </svg>
        );

      case 'Robot':
        return (
          <svg width="120" height="120" viewBox="0 0 16 16" className="pixelated drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            {/* Antenna */}
            <rect x="7" y="0" width="2" height="2" fill="#ef4444" className="animate-ping" />
            <rect x="7.5" y="2" width="1" height="2" fill="#94a3b8" />
            {/* Metallic Head */}
            <rect x="3" y="4" width="10" height="6" fill={mainColor} />
            {/* Digital LED Eyes */}
            {isSleeping ? (
              <>
                <rect x="4" y="6" width="3" height="1" fill="#334155" />
                <rect x="9" y="6" width="3" height="1" fill="#334155" />
              </>
            ) : (
              <>
                <rect x="4" y="6" width="3" height="2" fill="#22c55e" className="animate-pulse" />
                <rect x="9" y="6" width="3" height="2" fill="#22c55e" className="animate-pulse" />
              </>
            )}
            {/* Mouth Grille */}
            <rect x="5" y="9" width="6" height="1" fill="#0f172a" />
            {/* Body */}
            <rect x="4" y="10" width="8" height="5" fill="#475569" />
            <rect x="6" y="11" width="4" height="2" fill="#38bdf8" />
          </svg>
        );

      default:
        return <div className="text-6xl">👾</div>;
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-6 glass-panel-glow rounded-3xl w-full max-w-md mx-auto">
      {/* Top Banner: Name, Age, Level */}
      <div className="w-full flex items-center justify-between mb-4 border-b border-indigo-500/30 pb-3">
        <div>
          <h2 className="text-xl font-bold font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-cyan-400">
            {petName}
          </h2>
          <span className="text-xs text-slate-400 font-mono">Species: {petType}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-xs px-2.5 py-1 rounded-full font-bold font-pixel">
            Lv. {level}
          </span>
          <span className="bg-slate-800 text-slate-300 text-xs px-2 py-1 rounded-full font-mono">
            {age} hrs old
          </span>
        </div>
      </div>

      {/* Main Avatar Display Container */}
      <div className="relative my-4 flex items-center justify-center min-h-[160px]">
        {/* Accessory */}
        {renderAccessory()}

        {/* Sleeping Zzz Particle */}
        {isSleeping && (
          <motion.div
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], y: [-10, -40], x: [0, 10] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
            className="absolute top-0 right-4 text-cyan-400 font-pixel text-sm font-bold z-10"
          >
            Zzz...
          </motion.div>
        )}

        {/* Hungry Drool Particle */}
        {isHungry && !isSleeping && isAlive && (
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="absolute bottom-2 right-6 text-blue-400 text-lg z-10"
          >
            💧
          </motion.div>
        )}

        {/* Sick Sweat Particle */}
        {isSick && isAlive && (
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="absolute top-2 left-6 text-teal-300 text-lg z-10"
          >
            💦
          </motion.div>
        )}

        {/* Animated Avatar Box */}
        <motion.div
          animate={
            isSick
              ? { x: [-3, 3, -3, 3, 0] }
              : isSleeping
              ? { scale: [1, 1.02, 1] }
              : { y: [0, -8, 0] }
          }
          transition={{
            repeat: Infinity,
            duration: isSick ? 0.3 : isSleeping ? 3 : 2,
            ease: 'easeInOut',
          }}
          className="relative cursor-pointer hover:scale-105 transition-transform"
        >
          {renderPixelAvatar()}
        </motion.div>
      </div>

      {/* Experience Progress Bar */}
      {isAlive && (
        <div className="w-full mt-2">
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
            <span>EXP</span>
            <span>{pet.experiencePoints || 0} / {level * 100} XP</span>
          </div>
          <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden border border-slate-700">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, ((pet.experiencePoints || 0) / (level * 100)) * 100)}%` }}
              className="bg-gradient-to-r from-amber-400 to-indigo-500 h-full rounded-full"
            />
          </div>
        </div>
      )}
    </div>
  );
};
