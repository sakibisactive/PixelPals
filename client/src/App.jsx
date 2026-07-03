import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Heart,
  ShoppingBag,
  Trophy,
  BookOpen,
  Volume2,
  VolumeX,
  PlusCircle,
  ShieldAlert,
  Coins,
  X,
  Skull,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { usePetStatus } from './hooks/usePetStatus.js';
import { PetDisplay } from './components/PetDisplay.jsx';
import { MoodIndicator } from './components/MoodIndicator.jsx';
import { StatBars } from './components/StatBars.jsx';
import { ActionButtons } from './components/ActionButtons.jsx';
import { InventoryManager } from './components/InventoryManager.jsx';
import { ActivityLog } from './components/ActivityLog.jsx';
import { AdoptionCenter } from './components/AdoptionCenter.jsx';
import { Shop } from './components/Shop.jsx';
import { PetGraveyard } from './components/PetGraveyard.jsx';
import { MinigameModal } from './components/MinigameModal.jsx';
import { JournalView } from './components/JournalView.jsx';
import { LeaderboardView } from './components/LeaderboardView.jsx';
import { AdminDashboard } from './components/AdminDashboard.jsx';
import { AuthModal } from './components/AuthModal.jsx';

import { setActiveModal, removeNotification, toggleAudioMute } from './store/uiSlice.js';
import { logoutUser } from './store/userSlice.js';
import { setPetData } from './store/petSlice.js';
import { soundFX } from './services/audioService.js';
import api from './services/api.js';

export default function App() {
  const dispatch = useDispatch();
  const { pet, history, mood } = useSelector((state) => state.pet);
  const { coins, user, isAuthenticated } = useSelector((state) => state.user);
  const { activeModal, notifications, isMuted } = useSelector((state) => state.ui);

  const [broadcast, setBroadcast] = useState('');

  // Auto connect or fetch default pet status if authenticated
  const petIdToFetch = pet?.petId || user?.currentPetId || 'seed_cat';
  usePetStatus(isAuthenticated ? petIdToFetch : null);

  // Fetch system broadcast message
  useEffect(() => {
    api.get('/admin/broadcast')
      .then((res) => { if (res.broadcast) setBroadcast(res.broadcast); })
      .catch(() => {});
  }, []);

  const handleToggleMute = () => {
    soundFX.toggleMute();
    dispatch(toggleAudioMute());
  };

  const handleLogout = () => {
    localStorage.removeItem('pixelpals_token');
    dispatch(logoutUser());
    dispatch(setPetData({ pet: null }));
    dispatch(setActiveModal(null));
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-100 relative pb-12">
      {/* Broadcast Banner */}
      {broadcast && (
        <div className="bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 text-white py-1.5 px-4 text-center text-xs font-pixel flex items-center justify-center gap-2 shadow-md">
          <span>📢 ANNOUNCEMENT: {broadcast}</span>
          <button onClick={() => setBroadcast('')} className="ml-2 hover:opacity-80">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand Logo */}
          <div
            onClick={() => dispatch(setActiveModal(null))}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="p-2 bg-indigo-600/30 rounded-xl border border-indigo-500/40 group-hover:scale-110 transition-transform">
              <Heart size={20} className="text-pink-400 fill-pink-400" />
            </div>
            <div>
              <h1 className="text-lg font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-cyan-400">
                PixelPals
              </h1>
              <span className="text-[10px] font-mono text-slate-400 block -mt-1">
                Virtual Pet Simulator
              </span>
            </div>
          </div>

          {/* Quick Stats & Controls */}
          <div className="flex items-center gap-2 sm:gap-4">
            {isAuthenticated && (
              <>
                {/* User Info Badge */}
                <div className="hidden sm:flex items-center gap-1.5 bg-slate-800/80 border border-slate-700 px-3 py-1 rounded-full text-xs font-pixel text-indigo-300">
                  <UserIcon size={14} />
                  <span>{user?.username}</span>
                </div>

                {/* Coins */}
                <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-pixel text-amber-300">
                  <Coins size={14} />
                  <span>{coins}</span>
                </div>
              </>
            )}

            {/* Sound Mute Toggle */}
            <button
              onClick={handleToggleMute}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Toggle Audio"
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            {isAuthenticated ? (
              <>
                <button
                  onClick={() => dispatch(setActiveModal('adoption'))}
                  className="px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 font-pixel text-[10px] rounded-xl flex items-center gap-1 transition-all"
                >
                  <PlusCircle size={14} /> Adopt
                </button>

                <button
                  onClick={() => dispatch(setActiveModal('shop'))}
                  className="px-3 py-1.5 bg-amber-600/30 hover:bg-amber-600/50 border border-amber-500/40 text-amber-300 font-pixel text-[10px] rounded-xl flex items-center gap-1 transition-all"
                >
                  <ShoppingBag size={14} /> Shop
                </button>

                <button
                  onClick={() => dispatch(setActiveModal('graveyard'))}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-xl border border-slate-700 transition-all"
                  title="Pet Graveyard"
                >
                  <Skull size={16} />
                </button>

                <button
                  onClick={() => dispatch(setActiveModal('admin'))}
                  className="p-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800/60 rounded-xl transition-all"
                  title="Admin Dashboard"
                >
                  <ShieldAlert size={16} />
                </button>

                <button
                  onClick={handleLogout}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-xl border border-slate-700 transition-all"
                  title="Log Out"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : null}
          </div>
        </div>
      </header>

      {/* Toast Notifications Overlay */}
      <div className="fixed top-20 right-4 z-50 space-y-2 pointer-events-none max-w-sm w-full">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => dispatch(removeNotification(n.id))}
            className={`pointer-events-auto p-3 rounded-2xl border shadow-xl text-xs font-medium font-sans flex items-center justify-between cursor-pointer animate-slide-in ${
              n.type === 'warning'
                ? 'bg-amber-950/90 border-amber-500/50 text-amber-200'
                : n.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-200'
                : n.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
                : 'bg-indigo-950/90 border-indigo-500/50 text-indigo-200'
            }`}
          >
            <span>{n.message}</span>
            <X size={14} className="ml-2 shrink-0 opacity-70 hover:opacity-100" />
          </div>
        ))}
      </div>

      {/* Main App Workspace */}
      <main className="max-w-7xl mx-auto px-4 py-6 flex-1 w-full space-y-6">
        {!isAuthenticated ? (
          /* Render Auth/Landing Screen if not logged in */
          <AuthModal />
        ) : (
          <>
            {/* Active Modal Renderer */}
            {activeModal === 'adoption' && <AdoptionCenter />}
            {activeModal === 'shop' && <Shop />}
            {activeModal === 'graveyard' && <PetGraveyard />}
            {activeModal === 'minigame' && <MinigameModal />}
            {activeModal === 'journal' && <JournalView />}
            {activeModal === 'leaderboard' && <LeaderboardView />}
            {activeModal === 'admin' && <AdminDashboard />}

            {/* Primary Pet Dashboard (Shown when modal is closed or as background) */}
            {!activeModal && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Pet Visual Display & Mood (5 cols) */}
                <div className="lg:col-span-5 space-y-4 flex flex-col items-center">
                  <PetDisplay pet={pet} mood={mood} />
                  <MoodIndicator pet={pet} mood={mood} />

                  <div className="flex gap-2 w-full max-w-md">
                    <button
                      onClick={() => dispatch(setActiveModal('journal'))}
                      className="flex-1 py-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/70 rounded-2xl text-xs font-pixel text-cyan-300 flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <BookOpen size={14} /> Diary Journal
                    </button>
                    <button
                      onClick={() => dispatch(setActiveModal('leaderboard'))}
                      className="flex-1 py-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/70 rounded-2xl text-xs font-pixel text-amber-300 flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Trophy size={14} /> Leaderboard
                    </button>
                  </div>
                </div>

                {/* Right Column: Vitals, Actions, Inventory, Activity Log (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                  <StatBars stats={pet?.stats} statsMax={pet?.statsMax || 100} />
                  <ActionButtons />
                  <InventoryManager />
                  <ActivityLog history={history} />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 pt-6 text-center text-xs text-slate-500 font-mono">
        PixelPals Virtual Pet Simulator • Built with MERN Stack, Upstash Redis & Node-Cron
      </footer>
    </div>
  );
}
