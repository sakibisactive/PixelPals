import React from 'react';
import { motion } from 'framer-motion';

export const MoodIndicator = ({ pet, mood }) => {
  if (!pet || !mood) return null;

  const getDialogue = () => {
    if (!pet.isAlive) return `${pet.petName} has passed away. Resurrect to bring them back!`;
    if (pet.isSleeping) return `Zzz... I'm sleeping soundly. Restoring energy!`;
    if (pet.stats.hunger < 25) return `I'm starving! Feed me soon! 🍱`;
    if (pet.stats.health < 25) return `I feel sick... Need a Medkit! 🩺`;
    if (pet.stats.cleanliness < 25) return `I need a bath! 🧼`;
    if (pet.stats.happiness < 30) return `I'm feeling lonely. Let's play a game! ⚽`;
    return mood.message || `I'm happy spending time with you! 😊`;
  };

  return (
    <div className="w-full flex items-center justify-center gap-3 my-2">
      {/* Emoji Indicator */}
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="text-4xl p-2 bg-slate-800/80 rounded-2xl border border-slate-700 shadow-lg"
      >
        {mood.emoji || '😊'}
      </motion.div>

      {/* Dynamic Speech Bubble */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="relative bg-slate-800/90 text-slate-100 px-4 py-2.5 rounded-2xl border border-indigo-500/30 text-xs font-medium max-w-xs shadow-md"
      >
        {/* Tail point */}
        <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-0 h-0 border-y-4 border-y-transparent border-r-8 border-r-slate-800" />
        <span className="font-pixel text-[10px] text-indigo-300 block mb-0.5 uppercase tracking-wide">
          {pet.petName} says:
        </span>
        <p className="text-slate-200 leading-relaxed font-sans">{getDialogue()}</p>
      </motion.div>
    </div>
  );
};
