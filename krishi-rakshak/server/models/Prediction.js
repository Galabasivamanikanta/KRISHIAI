import mongoose from 'mongoose';

const PredictionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  imageUrl: { type: String, required: false },
  cropType: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
  symptoms: { type: String, required: false },
  language: { type: String, required: true },
  predictedDisease: { type: mongoose.Schema.Types.ObjectId, ref: 'Disease', required: true },
  confidence: { type: Number, required: true },
  aiResponse: { type: Object, default: {} },
  timestamp: { type: Date, default: Date.now },
  isOffline: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Prediction', PredictionSchema);
