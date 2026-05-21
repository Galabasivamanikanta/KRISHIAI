import mongoose from 'mongoose';
import Crop from '../models/Crop.js';
import Disease from '../models/Disease.js';
import Pesticide from '../models/Pesticide.js';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getCrops = async (req, res, next) => {
  try {
    const crops = await Crop.find().populate({ path: 'commonDiseases', select: 'name type severity' });
    res.json(crops);
  } catch (error) {
    next(error);
  }
};

export const getCropById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid crop ID' });
    }

    const crop = await Crop.findById(req.params.id).populate({
      path: 'commonDiseases',
      select: 'name type severity symptoms cause recommendedPesticides',
      populate: { path: 'recommendedPesticides', select: 'name type dosage localName' }
    });

    if (!crop) {
      return res.status(404).json({ error: 'Crop not found' });
    }

    res.json(crop);
  } catch (error) {
    next(error);
  }
};

export const getDiseases = async (req, res, next) => {
  try {
    const diseases = await Disease.find()
      .populate({ path: 'crop', select: 'name icon' })
      .populate({ path: 'recommendedPesticides', select: 'name type dosage localName priceRange' });
    res.json(diseases);
  } catch (error) {
    next(error);
  }
};

export const getDiseaseById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid disease ID' });
    }

    const disease = await Disease.findById(req.params.id)
      .populate({ path: 'crop', select: 'name icon scientificName' })
      .populate({ path: 'recommendedPesticides', select: 'name localName type dosage applicationMethod safetyPrecautions priceRange organicAlternative' });

    if (!disease) {
      return res.status(404).json({ error: 'Disease not found' });
    }

    res.json(disease);
  } catch (error) {
    next(error);
  }
};

export const getDiseasesByCropId = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid crop ID' });
    }

    const diseases = await Disease.find({ crop: req.params.id })
      .populate({ path: 'crop', select: 'name icon' })
      .populate({ path: 'recommendedPesticides', select: 'name type dosage localName' });
    res.json(diseases);
  } catch (error) {
    next(error);
  }
};

export const syncAll = async (req, res, next) => {
  try {
    const [crops, diseases, pesticides] = await Promise.all([
      Crop.find().populate({ path: 'commonDiseases', select: 'name type severity' }),
      Disease.find().populate({ path: 'crop', select: 'name icon' }),
      Pesticide.find()
    ]);

    res.json({
      syncedAt: new Date().toISOString(),
      crops,
      diseases,
      pesticides
    });
  } catch (error) {
    next(error);
  }
};
