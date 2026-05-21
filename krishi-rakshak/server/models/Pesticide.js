import mongoose from 'mongoose';

const localizedString = {
  type: Map,
  of: String,
  required: true
};

const PesticideSchema = new mongoose.Schema({
  name: { type: String, required: true },
  localName: localizedString,
  type: { type: String, enum: ['chemical', 'organic', 'biological'], required: true },
  targetDiseases: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Disease' }],
  activeIngredient: { type: String, required: true },
  dosage: { type: String, required: true },
  applicationMethod: { type: String, required: true },
  safetyPrecautions: localizedString,
  waitingPeriodDays: { type: Number, required: true },
  priceRange: {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    unit: { type: String, default: '₹/liter' }
  },
  brands: [{ type: String }],
  organicAlternative: { type: String, required: true }
}, {
  timestamps: true,
  toJSON: { flattenMaps: true },
  toObject: { flattenMaps: true }
});

export default mongoose.model('Pesticide', PesticideSchema);
