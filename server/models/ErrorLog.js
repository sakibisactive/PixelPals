import mongoose from 'mongoose';

const errorLogSchema = new mongoose.Schema({
  level: { type: String, default: 'error' },
  message: { type: String, required: true },
  stack: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('ErrorLog', errorLogSchema);
