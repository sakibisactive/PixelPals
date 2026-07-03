import React, { useEffect, useState } from 'react';
import { Trophy, Award } from 'lucide-react';
import api from '../services/api.js';

export const LeaderboardView = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/leaderboard');
        if (res.success) setLeaderboard(res.leaderboard);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="w-full max-w-2xl glass-panel p-6 rounded-3xl mx-auto space-y-4 my-4">
      <div className="flex items-center gap-2 border-b border-slate-700/60 pb-3">
        <Trophy size={20} className="text-amber-400" />
        <h3 className="text-sm font-pixel text-slate-100">Global Pet Leaderboard</h3>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 font-mono text-center py-6">Loading rankings...</p>
      ) : leaderboard.length === 0 ? (
        <p className="text-xs text-slate-500 font-mono text-center py-6">No global rankings available yet.</p>
      ) : (
        <div className="space-y-2">
          {leaderboard.map((p, idx) => (
            <div
              key={p.petId || idx}
              className="flex items-center justify-between bg-slate-900/60 p-3 rounded-2xl border border-slate-800"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-7 h-7 flex items-center justify-center font-pixel text-xs rounded-full ${
                    idx === 0
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : idx === 1
                      ? 'bg-slate-300 text-slate-950 font-bold'
                      : idx === 2
                      ? 'bg-amber-700 text-slate-100 font-bold'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {idx + 1}
                </span>
                <div>
                  <div className="font-pixel text-xs text-slate-100 flex items-center gap-2">
                    {p.petName}
                    <span className="text-[10px] text-slate-400 font-sans">({p.petType})</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">Age: {p.age} hrs</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs px-3 py-1 rounded-full font-pixel font-bold">
                  Level {p.level}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
