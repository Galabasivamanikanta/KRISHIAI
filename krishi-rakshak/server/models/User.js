import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  village: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, required: true },
  preferredLanguage: { type: String, default: 'te' },
  passwordHash: { type: String, required: true },
  predictions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Prediction' }]
}, { timestamps: true });

export default mongoose.model('User', UserSchema);
