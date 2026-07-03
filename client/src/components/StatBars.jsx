import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Utensils, Smile, Zap, Heart, Sparkles } from 'lucide-react';

export const StatBars = memo(({ stats, statsMax = 100 }) => {
  if (!stats) return null;

  const statList = [
    {
      key: 'hunger',
      label: 'Hunger',
      val: stats.hunger || 0,
      color: 'from-orange-500 to-amber-400',
      bgColor: 'bg-orange-500/20',
      borderColor: 'border-orange-500/40',
      textColor: 'text-orange-400',
      icon: Utensils,
    },
    {
      key: 'happiness',
      label: 'Happiness',
      val: stats.happiness || 0,
      color: 'from-yellow-400 to-amber-300',
      bgColor: 'bg-yellow-500/20',
      borderColor: 'border-yellow-500/40',
      textColor: 'text-yellow-400',
      icon: Smile,
    },
    {
      key: 'energy',
      label: 'Energy',
      val: stats.energy || 0,
      color: 'from-cyan-400 to-blue-500',
      bgColor: 'bg-cyan-500/20',
      borderColor: 'border-cyan-500/40',
      textColor: 'text-cyan-400',
      icon: Zap,
    },
    {
      key: 'health',
      label: 'Health',
      val: stats.health || 0,
      color: 'from-red-500 to-rose-400',
      bgColor: 'bg-red-500/20',
      borderColor: 'border-red-500/40',
      textColor: 'text-red-400',
      icon: Heart,
    },
    {
      key: 'cleanliness',
      label: 'Cleanliness',
      val: stats.cleanliness || 0,
      color: 'from-teal-400 to-emerald-500',
      bgColor: 'bg-teal-500/20',
      borderColor: 'border-teal-500/40',
      textColor: 'text-teal-400',
      icon: Sparkles,
    },
  ];

  return (
    <div className="w-full glass-panel p-5 rounded-3xl space-y-3 shadow-xl">
      <h3 className="text-xs font-pixel text-slate-400 uppercase tracking-wider mb-2">
        Pet Vitals & Status
      </h3>

      {statList.map((st) => {
        const Icon = st.icon;
        const pct = Math.min(100, Math.max(0, Math.round((st.val / statsMax) * 100)));
        const isCritical = st.val < 30;

        return (
          <div key={st.key} className="space-y-1">
            <div className="flex justify-between items-center text-xs font-medium">
              <span className={`flex items-center gap-1.5 ${st.textColor}`}>
                <Icon size={14} className={isCritical ? 'animate-bounce' : ''} />
                <span>{st.label}</span>
              </span>
              <span className={`font-mono ${isCritical ? 'text-red-400 font-bold animate-pulse' : 'text-slate-300'}`}>
                {st.val} / {statsMax} ({pct}%)
              </span>
            </div>

            <div className={`w-full ${st.bgColor} border ${st.borderColor} rounded-full h-3 overflow-hidden p-0.5 relative`}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={`bg-gradient-to-r ${st.color} h-full rounded-full shadow-[0_0_10px_rgba(255,255,255,0.3)]`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
});

StatBars.displayName = 'StatBars';
