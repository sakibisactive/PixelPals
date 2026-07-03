import User from '../models/User.js';
import Pet from '../models/Pet.js';

export const SHOP_ITEMS = [
  { id: 'item_treat', name: 'Delicious Treat', cost: 15, category: 'food', description: '+5 Hunger, +20 Happiness', icon: '🍬' },
  { id: 'item_premium_food', name: 'Gourmet Feast', cost: 40, category: 'food', description: '+25 Hunger, +15 Happiness', icon: '🍖' },
  { id: 'item_toy_ball', name: 'Interactive Toy Ball', cost: 30, category: 'toy', description: 'Play fetch with +20% happiness bonus', icon: '⚽' },
  { id: 'item_medkit', name: 'Emergency Medkit', cost: 60, category: 'medicine', description: 'Restores +30 Health immediately', icon: '🩺' },
  { id: 'item_hat', name: 'Party Hat', cost: 100, category: 'accessory', description: 'Cosmetic accessory for your pet', icon: '🥳' },
  { id: 'item_shades', name: 'Cool Sunglasses', cost: 120, category: 'accessory', description: 'Cosmetic accessory for your pet', icon: '🕶️' },
  { id: 'item_cape', name: 'Hero Cape', cost: 150, category: 'accessory', description: 'Cosmetic accessory for your pet', icon: '🦸' },
];

export const getShopCatalog = (req, res) => {
  res.json({ success: true, items: SHOP_ITEMS });
};

export const buyItem = async (req, res) => {
  try {
    const { userId, itemId, petId } = req.body;
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return res.status(404).json({ success: false, error: 'Item not found in shop.' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });

    if (user.coins < item.cost) {
      return res.status(400).json({ success: false, error: `Insufficient coins. Item costs ${item.cost} coins.` });
    }

    user.coins -= item.cost;

    if (item.category === 'accessory' && petId) {
      const accessoryType = item.id.replace('item_', '');
      await Pet.updateOne({ petId }, { accessory: accessoryType });
    } else {
      const existing = user.inventory.find((i) => i.itemName === item.name);
      if (existing) {
        existing.quantity += 1;
      } else {
        user.inventory.push({ itemName: item.name, quantity: 1, category: item.category });
      }
    }

    await user.save();
    res.json({ success: true, user, boughtItem: item });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
