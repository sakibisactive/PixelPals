import mongoose from 'mongoose';

const petSchema = new mongoose.Schema({
  petId: { type: String, required: true, unique: true, index: true },
  petName: { type: String, required: true, trim: true },
  petType: {
    type: String,
    required: true,
    enum: ['Cat', 'Dog', 'Dragon', 'Unicorn', 'Robot'],
  },
  petColor: { type: String, default: '#6366f1' },
  colorPalette: { type: String, default: 'classic' },
  accessory: { type: String, default: 'none' },
  stats: {
    hunger: { type: Number, default: 75, min: 0, max: 200 },
    happiness: { type: Number, default: 75, min: 0, max: 200 },
    energy: { type: Number, default: 80, min: 0, max: 200 },
    health: { type: Number, default: 75, min: 0, max: 200 },
    cleanliness: { type: Number, default: 75, min: 0, max: 200 },
  },
  statsMax: { type: Number, default: 100 },
  age: { type: Number, default: 0 }, // in hours
  level: { type: Number, default: 1 },
  experiencePoints: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now },
  isAlive: { type: Boolean, default: true },
  deathReason: { type: String, default: '' },
  isSleeping: { type: Boolean, default: false },
}, { timestamps: true });

// Index for fast query
petSchema.index({ isAlive: 1, lastUpdated: 1 });

export default mongoose.model('Pet', petSchema);
