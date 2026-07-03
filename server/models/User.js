import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema({
  itemName: { type: String, required: true },
  quantity: { type: Number, default: 1, min: 0 },
  category: { type: String, default: 'food' }, // food, toy, medicine, accessory
}, { _id: false });

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, index: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true },
  currentPetId: { type: String, default: '' },
  inventory: {
    type: [inventoryItemSchema],
    default: [
      { itemName: 'Treat', quantity: 3, category: 'food' },
      { itemName: 'Toy Ball', quantity: 1, category: 'toy' },
      { itemName: 'Medkit', quantity: 1, category: 'medicine' },
    ],
  },
  coins: { type: Number, default: 100 },
  dailyStreak: { type: Number, default: 1 },
  lastLogin: { type: Date, default: Date.now },
  achievements: { type: [String], default: [] },
  joinDate: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
