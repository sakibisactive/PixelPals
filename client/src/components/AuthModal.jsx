import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Sparkles, LogIn, UserPlus, Heart, Play } from 'lucide-react';
import api from '../services/api.js';
import { setAuthUser } from '../store/userSlice.js';
import { setPetData } from '../store/petSlice.js';
import { addNotification } from '../store/uiSlice.js';

export const AuthModal = () => {
  const dispatch = useDispatch();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      dispatch(addNotification({ message: 'Username and password required!', type: 'warning' }));
      return;
    }

    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? { username: username.trim(), email: email.trim(), password } : { username: username.trim(), password };

      const res = await api.post(endpoint, payload);

      if (res.success) {
        localStorage.setItem('pixelpals_token', res.token);
        dispatch(setAuthUser({ user: res.user, token: res.token }));

        if (res.dailyStreak && res.bonusCoins > 0) {
          dispatch(
            addNotification({
              message: `🔥 Daily Login Streak: ${res.dailyStreak} Days! Earned +${res.bonusCoins} Bonus Coins!`,
              type: 'success',
            })
          );
        } else {
          dispatch(addNotification({ message: `Welcome ${res.user.username}!`, type: 'success' }));
        }

        // Fetch user me data if pet exists
        try {
          const meRes = await api.get('/auth/me');
          if (meRes.currentPet) {
            dispatch(setPetData({ pet: meRes.currentPet }));
          }
        } catch (e) {
          // ignore if no pet
        }
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Login for instant instructor evaluation
  const handleQuickDemoLogin = async () => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        username: 'PixelMaster',
        password: 'PixelUser2026!',
      });
      if (res.success) {
        localStorage.setItem('pixelpals_token', res.token);
        dispatch(setAuthUser({ user: res.user, token: res.token }));
        dispatch(addNotification({ message: 'Logged in as Demo User (PixelMaster)!', type: 'success' }));

        const meRes = await api.get('/auth/me');
        if (meRes.currentPet) {
          dispatch(setPetData({ pet: meRes.currentPet }));
        }
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md glass-panel-glow p-8 rounded-3xl space-y-6 relative overflow-hidden shadow-2xl">
        {/* Decorative Top Glow */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-indigo-600/30 rounded-2xl border border-indigo-500/40 mb-1 animate-bounce-slow">
            <Heart size={28} className="text-pink-400 fill-pink-400" />
          </div>
          <h1 className="text-2xl font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-cyan-400">
            PixelPals
          </h1>
          <p className="text-xs text-slate-300 font-sans">
            {isRegister ? 'Create your trainer account to adopt & care for digital pets' : 'Welcome back! Log in to check on your virtual pets.'}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex bg-slate-900/80 p-1 rounded-2xl border border-slate-800 text-xs font-pixel">
          <button
            onClick={() => setIsRegister(false)}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              !isRegister ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LogIn size={14} /> Log In
          </button>
          <button
            onClick={() => setIsRegister(true)}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              isRegister ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus size={14} /> Register
          </button>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-pixel text-slate-300 block">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. PixelMaster"
              required
              className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-sans"
            />
          </div>

          {isRegister && (
            <div className="space-y-1">
              <label className="text-[11px] font-pixel text-slate-300 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-pixel text-slate-300 block">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-pixel text-xs rounded-xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Sparkles size={16} />
            <span>{loading ? 'Processing...' : isRegister ? 'Create Account' : 'Log In to PixelPals'}</span>
          </button>
        </form>

        {/* Quick Demo Login Option */}
        <div className="border-t border-slate-800/80 pt-4 text-center space-y-2">
          <span className="text-[10px] font-mono text-slate-400 block">Or test instantly without registering:</span>
          <button
            onClick={handleQuickDemoLogin}
            disabled={loading}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-pixel text-[10px] rounded-xl flex items-center justify-center gap-2 shadow-md transition-all"
          >
            <Play size={12} fill="#f59e0b" /> Demo Login (PixelMaster)
          </button>
        </div>
      </div>
    </div>
  );
};
