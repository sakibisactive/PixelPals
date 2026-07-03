import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingBag, Coins, Check } from 'lucide-react';
import api from '../services/api.js';
import { addInventoryItem, updateCoins } from '../store/userSlice.js';
import { addNotification } from '../store/uiSlice.js';
import { SHOP_ITEMS } from '../../../server/controllers/shopController.js'; // fallback catalog

const CATALOG = [
  { id: 'item_treat', name: 'Delicious Treat', cost: 15, category: 'food', description: '+5 Hunger, +20 Happiness', icon: '🍬' },
  { id: 'item_premium_food', name: 'Gourmet Feast', cost: 40, category: 'food', description: '+25 Hunger, +15 Happiness', icon: '🍖' },
  { id: 'item_toy_ball', name: 'Interactive Toy Ball', cost: 30, category: 'toy', description: 'Play fetch with +20% happiness bonus', icon: '⚽' },
  { id: 'item_medkit', name: 'Emergency Medkit', cost: 60, category: 'medicine', description: 'Restores +30 Health immediately', icon: '🩺' },
  { id: 'item_hat', name: 'Party Hat', cost: 100, category: 'accessory', description: 'Cosmetic accessory for your pet', icon: '🥳' },
  { id: 'item_shades', name: 'Cool Sunglasses', cost: 120, category: 'accessory', description: 'Cosmetic accessory for your pet', icon: '🕶️' },
  { id: 'item_cape', name: 'Hero Cape', cost: 150, category: 'accessory', description: 'Cosmetic accessory for your pet', icon: '🦸' },
];

export const Shop = () => {
  const dispatch = useDispatch();
  const { user, coins } = useSelector((state) => state.user);
  const { pet } = useSelector((state) => state.pet);
  const [buyingId, setBuyingId] = useState(null);

  const handleBuy = async (item) => {
    if (coins < item.cost) {
      dispatch(addNotification({ message: `Need ${item.cost} coins. Play minigame to earn coins!`, type: 'warning' }));
      return;
    }

    setBuyingId(item.id);
    try {
      if (user?._id) {
        const res = await api.post('/shop/buy', {
          userId: user._id,
          itemId: item.id,
          petId: pet?.petId,
        });
        if (res.success) {
          dispatch(updateCoins(-item.cost));
          dispatch(addInventoryItem({ itemName: item.name, category: item.category }));
          dispatch(addNotification({ message: `Purchased ${item.name}!`, type: 'success' }));
        }
      } else {
        // Local state purchase fallback
        dispatch(updateCoins(-item.cost));
        dispatch(addInventoryItem({ itemName: item.name, category: item.category }));
        dispatch(addNotification({ message: `Purchased ${item.name}!`, type: 'success' }));
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <div className="w-full max-w-3xl glass-panel-glow p-6 rounded-3xl mx-auto space-y-6 my-4">
      <div className="flex justify-between items-center border-b border-indigo-500/30 pb-4">
        <div className="flex items-center gap-2">
          <ShoppingBag size={24} className="text-amber-400" />
          <h2 className="text-xl font-pixel text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-indigo-400">
            Pixel Shop & Mart
          </h2>
        </div>
        <div className="flex items-center gap-2 bg-amber-500/20 border border-amber-500/40 text-amber-300 font-pixel text-xs px-3.5 py-1.5 rounded-full shadow-lg">
          <Coins size={16} />
          <span>{coins} Coins</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CATALOG.map((item) => (
          <div
            key={item.id}
            className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-slate-800 hover:border-indigo-500/40 transition-all"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl p-2 bg-slate-900 rounded-xl border border-slate-800">
                {item.icon}
              </span>
              <div>
                <h4 className="font-pixel text-xs text-slate-100">{item.name}</h4>
                <p className="text-[10px] text-slate-400 font-sans mt-0.5">{item.description}</p>
              </div>
            </div>

            <button
              disabled={buyingId === item.id || coins < item.cost}
              onClick={() => handleBuy(item)}
              className="py-2 px-3 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white font-pixel text-[10px] rounded-xl flex items-center gap-1 shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:hover:scale-100"
            >
              <Coins size={12} />
              <span>{item.cost}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
