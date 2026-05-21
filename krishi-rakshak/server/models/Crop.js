import mongoose from 'mongoose';

const localizedString = {
  type: Map,
  of: String,
  required: true
};

const CropSchema = new mongoose.Schema({
  name: localizedString,
  scientificName: { type: String, required: true },
  season: [{ type: String, required: true }],
  regions: [{ type: String, required: true }],
  soilType: [{ type: String, required: true }],
  commonDiseases: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Disease' }],
  icon: { type: String, required: true },
  description: localizedString,
  careGuide: localizedString
}, {
  timestamps: true,
  toJSON: { flattenMaps: true },
  toObject: { flattenMaps: true }
});

export default mongoose.model('Crop', CropSchema);
