import React from 'react';
import { History, Clock, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const ActivityLog = ({ history = [] }) => {
  const formatTime = (isoStr) => {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="w-full glass-panel p-5 rounded-3xl space-y-3 shadow-xl">
      <div className="flex items-center gap-2 border-b border-slate-700/60 pb-3">
        <History size={16} className="text-indigo-400" />
        <h3 className="text-xs font-pixel text-slate-400 uppercase tracking-wider">
          Care Activity Log (Last 20)
        </h3>
      </div>

      <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
        {history.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4 font-mono">
            No care actions recorded yet.
          </p>
        ) : (
          history.map((act, idx) => (
            <div
              key={act._id || idx}
              className="flex items-start justify-between bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/80 text-xs hover:border-slate-700 transition-colors"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-pixel text-[10px] text-indigo-300 uppercase">
                    [{act.actionType}]
                  </span>
                  <span className="text-slate-300 font-medium">{act.notes || 'Care Action'}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                  <Clock size={10} />
                  <span>{formatTime(act.timestamp)}</span>
                </div>
              </div>

              {/* Stat Delta Pills */}
              <div className="flex flex-wrap gap-1 items-center justify-end max-w-[140px]">
                {act.statChanges &&
                  Object.entries(act.statChanges).map(([k, val]) => {
                    if (val === 0) return null;
                    const isPositive = val > 0;
                    return (
                      <span
                        key={k}
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                          isPositive
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                        {k.slice(0, 3)} {isPositive ? `+${val}` : val}
                      </span>
                    );
                  })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
