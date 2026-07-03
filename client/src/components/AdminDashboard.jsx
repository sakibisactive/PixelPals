import React, { useState } from 'react';
import { ShieldAlert, RefreshCw, Download, Megaphone, HeartPulse, Lock } from 'lucide-react';
import api from '../services/api.js';
import { addNotification } from '../store/uiSlice.js';
import { useDispatch } from 'react-redux';

export const AdminDashboard = () => {
  const dispatch = useDispatch();
  const [password, setPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form states for admin actions
  const [targetPetId, setTargetPetId] = useState('');
  const [statOverrides, setStatOverrides] = useState({ hunger: 100, health: 100, happiness: 100 });
  const [broadcastText, setBroadcastText] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password) return;

    setLoading(true);
    try {
      const res = await api.get('/admin/analytics', {
        headers: { 'x-admin-password': password },
      });
      if (res.success) {
        setAnalytics(res.analytics);
        setIsUnlocked(true);
        dispatch(addNotification({ message: 'Admin Dashboard Unlocked!', type: 'success' }));
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message || 'Invalid Master Password', type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  const handleResurrect = async () => {
    if (!targetPetId.trim()) return;
    try {
      const res = await api.post(
        '/admin/resurrect',
        { petId: targetPetId.trim() },
        { headers: { 'x-admin-password': password } }
      );
      if (res.success) {
        dispatch(addNotification({ message: res.message, type: 'success' }));
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    }
  };

  const handleAdjustStats = async () => {
    if (!targetPetId.trim()) return;
    try {
      const res = await api.post(
        '/admin/adjust-stats',
        { petId: targetPetId.trim(), stats: statOverrides },
        { headers: { 'x-admin-password': password } }
      );
      if (res.success) {
        dispatch(addNotification({ message: 'Pet stats successfully overridden!', type: 'success' }));
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    }
  };

  const handleBroadcast = async () => {
    try {
      const res = await api.post(
        '/admin/broadcast',
        { message: broadcastText },
        { headers: { 'x-admin-password': password } }
      );
      if (res.success) {
        dispatch(addNotification({ message: 'Broadcast published to all users!', type: 'success' }));
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    }
  };

  const handleExportCSV = () => {
    window.open(`/api/admin/export-csv?adminPassword=${encodeURIComponent(password)}`, '_blank');
  };

  if (!isUnlocked) {
    return (
      <div className="w-full max-w-md glass-panel-glow p-6 rounded-3xl mx-auto my-6 space-y-4">
        <div className="text-center space-y-2">
          <div className="flex justify-center text-red-400 text-3xl mb-1">
            <Lock />
          </div>
          <h3 className="text-lg font-pixel text-slate-100">Instructor & Admin Control Panel</h3>
          <p className="text-xs text-slate-400 font-sans">
            Enter master password to access analytics, stat overrides, pet resurrection, and CSV export.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Master Admin Password..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 text-slate-100 font-mono"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-pixel text-xs rounded-xl shadow-lg transition-all"
          >
            {loading ? 'Authenticating...' : 'Unlock Admin Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl glass-panel-glow p-6 rounded-3xl mx-auto my-6 space-y-6">
      <div className="flex justify-between items-center border-b border-rose-500/30 pb-4">
        <div className="flex items-center gap-2">
          <ShieldAlert size={24} className="text-rose-400" />
          <h2 className="text-xl font-pixel text-rose-300">Admin Control & Analytics Dashboard</h2>
        </div>
        <button
          onClick={handleExportCSV}
          className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-pixel text-xs rounded-xl flex items-center gap-1 border border-slate-700"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Analytics Summary */}
      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-pixel text-slate-400 block">TOTAL PETS</span>
            <span className="text-xl font-pixel text-indigo-400">{analytics.totalPets}</span>
          </div>
          <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-pixel text-slate-400 block">ACTIVE ALIVE</span>
            <span className="text-xl font-pixel text-emerald-400">{analytics.activePets}</span>
          </div>
          <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-pixel text-slate-400 block">AVG LIFESPAN</span>
            <span className="text-xl font-pixel text-amber-400">{analytics.avgLifespanHours} hrs</span>
          </div>
          <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-pixel text-slate-400 block">MOST POPULAR</span>
            <span className="text-xl font-pixel text-cyan-400">{analytics.mostPopularType}</span>
          </div>
        </div>
      )}

      {/* Manual Override Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Resurrect & Stat Override */}
        <div className="glass-panel p-4 rounded-2xl space-y-3">
          <h4 className="font-pixel text-xs text-slate-200 flex items-center gap-1">
            <HeartPulse size={14} className="text-rose-400" /> Manual Pet Override
          </h4>
          <input
            type="text"
            value={targetPetId}
            onChange={(e) => setTargetPetId(e.target.value)}
            placeholder="Target petId (e.g. pet_123456)..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-100"
          />

          <div className="flex gap-2">
            <button
              onClick={handleResurrect}
              className="w-1/2 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-pixel text-[10px] rounded-xl"
            >
              Resurrect Pet
            </button>
            <button
              onClick={handleAdjustStats}
              className="w-1/2 py-2 bg-amber-600 hover:bg-amber-700 text-white font-pixel text-[10px] rounded-xl"
            >
              Set Stats 100%
            </button>
          </div>
        </div>

        {/* System Announcement Broadcast */}
        <div className="glass-panel p-4 rounded-2xl space-y-3">
          <h4 className="font-pixel text-xs text-slate-200 flex items-center gap-1">
            <Megaphone size={14} className="text-amber-400" /> Broadcast System Alert
          </h4>
          <input
            type="text"
            value={broadcastText}
            onChange={(e) => setBroadcastText(e.target.value)}
            placeholder="Announcement message for all users..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
          />
          <button
            onClick={handleBroadcast}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-pixel text-[10px] rounded-xl"
          >
            Broadcast Announcement
          </button>
        </div>
      </div>
    </div>
  );
};
