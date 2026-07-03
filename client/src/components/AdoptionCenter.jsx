import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Sparkles, Heart } from 'lucide-react';
import api from '../services/api.js';
import { setPetData } from '../store/petSlice.js';
import { setActiveModal, addNotification } from '../store/uiSlice.js';

const PET_SPECIES = [
  {
    type: 'Cat',
    emoji: '🐱',
    color: '#f59e0b',
    difficulty: 'Easy',
    description: 'Independent feline companion. Loses happiness 30% slower than other pets.',
    traits: 'Slow Happiness Decay',
  },
  {
    type: 'Dog',
    emoji: '🐶',
    color: '#8b5cf6',
    difficulty: 'Easy',
    description: 'Social & energetic pup. Gains +20% extra happiness when playing games.',
    traits: 'Play Bonus (+20%)',
  },
  {
    type: 'Dragon',
    emoji: '🐲',
    color: '#ef4444',
    difficulty: 'Hard',
    description: 'Majestic mythical dragon. Demanding to maintain, but awards double experience points (2x XP).',
    traits: 'Double XP (2x)',
  },
  {
    type: 'Unicorn',
    emoji: '🦄',
    color: '#ec4899',
    difficulty: 'Medium',
    description: 'Magical horned creature. Restores health 50% faster during medical care.',
    traits: 'Fast Healing (+50%)',
  },
  {
    type: 'Robot',
    emoji: '🤖',
    color: '#06b6d4',
    difficulty: 'Medium',
    description: 'High-tech cybernetic pet. Cleanliness decays 50% slower; recharges energy when resting.',
    traits: 'Low Cleanliness Decay',
  },
];

export const AdoptionCenter = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);

  const [selectedType, setSelectedType] = useState('Cat');
  const [petName, setPetName] = useState('');
  const [petColor, setPetColor] = useState('#f59e0b');
  const [loading, setLoading] = useState(false);

  const handleAdopt = async (e) => {
    e.preventDefault();
    if (!petName.trim()) {
      dispatch(addNotification({ message: 'Please enter a name for your pet!', type: 'warning' }));
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/pets/adopt', {
        petType: selectedType,
        petName: petName.trim(),
        petColor,
        userId: user?._id,
      });

      if (res.success) {
        dispatch(setPetData({ pet: res.pet }));
        dispatch(addNotification({ message: `🎉 Welcome home ${res.pet.petName}!`, type: 'success' }));
        dispatch(setActiveModal(null));
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl glass-panel-glow p-6 rounded-3xl mx-auto space-y-6 my-4">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-cyan-400">
          Adoption Center
        </h2>
        <p className="text-xs text-slate-300 font-sans max-w-lg mx-auto">
          Choose your digital pet companion. Each species has unique stat decay traits, visual pixel representations, and gameplay bonuses!
        </p>
      </div>

      {/* Species Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {PET_SPECIES.map((sp) => {
          const isSelected = selectedType === sp.type;
          return (
            <div
              key={sp.type}
              onClick={() => {
                setSelectedType(sp.type);
                setPetColor(sp.color);
              }}
              className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-indigo-600/30 border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.4)] scale-105'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
              }`}
            >
              <div className="text-center">
                <span className="text-4xl block mb-2">{sp.emoji}</span>
                <h4 className="font-pixel text-sm text-slate-100">{sp.type}</h4>
                <span
                  className={`inline-block text-[9px] font-pixel px-2 py-0.5 rounded mt-1 ${
                    sp.difficulty === 'Easy'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : sp.difficulty === 'Medium'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {sp.difficulty}
                </span>
              </div>
              <div className="mt-3 text-[10px] text-slate-400 space-y-1">
                <p className="line-clamp-3">{sp.description}</p>
                <div className="text-indigo-300 font-medium font-mono text-[9px]">★ {sp.traits}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Naming and Color Customization Form */}
      <form onSubmit={handleAdopt} className="glass-panel p-5 rounded-2xl space-y-4 max-w-xl mx-auto">
        <div className="space-y-1">
          <label className="text-xs font-pixel text-slate-300 block">Name Your {selectedType}</label>
          <input
            type="text"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            placeholder="e.g. Pixel, Mittens, Sparky..."
            maxLength={18}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-100 font-sans"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-pixel text-slate-300 block">Pet Aura Color</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={petColor}
              onChange={(e) => setPetColor(e.target.value)}
              className="w-10 h-10 rounded cursor-pointer bg-transparent border-0"
            />
            <span className="text-xs font-mono text-slate-400">{petColor}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-pixel text-xs rounded-xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Heart size={16} fill="white" />
          <span>{loading ? 'Adopting...' : `Adopt ${selectedType}`}</span>
        </button>
      </form>
    </div>
  );
};
