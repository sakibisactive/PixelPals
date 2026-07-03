import mongoose from 'mongoose';

const petActionSchema = new mongoose.Schema({
  petId: { type: String, required: true, index: true },
  actionType: {
    type: String,
    required: true,
    enum: ['feed', 'play', 'clean', 'sleep', 'medicate', 'journal', 'level_up', 'resurrect', 'adopt'],
  },
  timestamp: { type: Date, default: Date.now },
  statChanges: {
    hunger: { type: Number, default: 0 },
    happiness: { type: Number, default: 0 },
    energy: { type: Number, default: 0 },
    health: { type: Number, default: 0 },
    cleanliness: { type: Number, default: 0 },
  },
  notes: { type: String, default: '' },
}, { timestamps: true });

petActionSchema.index({ petId: 1, timestamp: -1 });

export default mongoose.model('PetAction', petActionSchema);
