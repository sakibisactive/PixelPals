import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Skull, RefreshCw, HeartHandshake } from 'lucide-react';
import api from '../services/api.js';
import { setActiveModal } from '../store/uiSlice.js';

export const PetGraveyard = () => {
  const dispatch = useDispatch();
  const [graveyardPets, setGraveyardPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGraveyard = async () => {
      try {
        const res = await api.get('/leaderboard/graveyard');
        if (res.success) setGraveyardPets(res.graveyard);
      } catch (e) {
        console.error('Graveyard error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchGraveyard();
  }, []);

  return (
    <div className="w-full max-w-3xl glass-panel p-6 rounded-3xl mx-auto space-y-6 my-4">
      <div className="text-center space-y-2 border-b border-slate-700/60 pb-4">
        <div className="flex justify-center text-4xl mb-1">🪦</div>
        <h2 className="text-xl font-pixel text-slate-300">Pixel Memorial Graveyard</h2>
        <p className="text-xs text-slate-400 font-sans max-w-md mx-auto">
          Honoring the digital companions who left us. Pay your respects or start a new journey in the Adoption Center.
        </p>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 font-mono text-center py-6">Loading cemetery records...</p>
      ) : graveyardPets.length === 0 ? (
        <div className="text-center py-8 text-slate-400 space-y-3">
          <p className="text-xs font-pixel text-emerald-400">No pets have passed away yet! All pets are thriving.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-80 overflow-y-auto pr-1">
          {graveyardPets.map((p, idx) => (
            <div
              key={p._id || idx}
              className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-pixel text-xs text-slate-200">{p.petName}</h4>
                  <span className="text-[10px] text-slate-400 font-mono">Species: {p.petType}</span>
                </div>
                <span className="text-[10px] font-pixel bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
                  Level {p.level}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-[11px] text-slate-400 font-sans">
                <div>⌛ Lifespan: <span className="text-slate-200 font-mono">{p.age} hrs</span></div>
                <div className="text-rose-400 font-medium">💀 Cause: {p.deathReason || 'Passed away peacefully'}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-center pt-2">
        <button
          onClick={() => dispatch(setActiveModal('adoption'))}
          className="py-3 px-6 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-pixel text-xs rounded-xl shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
        >
          <HeartHandshake size={16} />
          <span>Adopt a New Pet</span>
        </button>
      </div>
    </div>
  );
};
