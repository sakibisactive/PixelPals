import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Package, Plus } from 'lucide-react';
import { usePetActions } from '../hooks/usePetActions.js';
import { setActiveModal } from '../store/uiSlice.js';

export const InventoryManager = () => {
  const dispatch = useDispatch();
  const { inventory } = useSelector((state) => state.user);
  const { pet } = useSelector((state) => state.pet);
  const { feed, heal } = usePetActions();

  const getItemIcon = (name) => {
    if (name.includes('Treat')) return '🍬';
    if (name.includes('Feast')) return '🍖';
    if (name.includes('Ball')) return '⚽';
    if (name.includes('Medkit')) return '🩺';
    if (name.includes('Hat')) return '🥳';
    if (name.includes('Sunglasses') || name.includes('Shades')) return '🕶️';
    if (name.includes('Cape')) return '🦸';
    return '📦';
  };

  const handleUseItem = (item) => {
    if (!pet || !pet.isAlive) return;
    if (item.itemName.includes('Treat')) feed('treat');
    else if (item.itemName.includes('Feast')) feed('premium');
    else if (item.itemName.includes('Medkit')) heal();
  };

  return (
    <div className="w-full glass-panel p-5 rounded-3xl space-y-3 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center gap-2">
          <Package size={16} className="text-amber-400" />
          <h3 className="text-xs font-pixel text-slate-400 uppercase tracking-wider">
            Pet Backpack & Inventory
          </h3>
        </div>
        <button
          onClick={() => dispatch(setActiveModal('shop'))}
          className="text-xs font-pixel text-amber-400 hover:text-amber-300 flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full"
        >
          <Plus size={12} /> Shop
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {inventory.length === 0 ? (
          <p className="col-span-4 text-xs text-slate-500 text-center py-3 font-mono">
            Backpack is empty. Visit the Shop to buy items!
          </p>
        ) : (
          inventory.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleUseItem(item)}
              className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all text-left group"
            >
              <span className="text-xl group-hover:scale-110 transition-transform">
                {getItemIcon(item.itemName)}
              </span>
              <div className="truncate">
                <div className="text-xs font-medium text-slate-200 truncate">{item.itemName}</div>
                <div className="text-[10px] text-slate-400 font-mono">Qty: x{item.quantity}</div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
