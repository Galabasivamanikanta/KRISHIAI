import mongoose from 'mongoose';

const localizedString = {
  type: Map,
  of: String,
  required: true
};

const DiseaseSchema = new mongoose.Schema({
  name: localizedString,
  crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
  type: { type: String, enum: ['fungal', 'bacterial', 'viral', 'pest', 'deficiency'], required: true },
  symptoms: localizedString,
  cause: localizedString,
  severity: { type: String, enum: ['low', 'medium', 'high'], required: true },
  images: [{ type: String }],
  recommendedPesticides: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Pesticide' }],
  organicRemedies: localizedString,
  preventionTips: localizedString
}, {
  timestamps: true,
  toJSON: { flattenMaps: true },
  toObject: { flattenMaps: true }
});

export default mongoose.model('Disease', DiseaseSchema);
