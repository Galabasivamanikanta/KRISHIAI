import mongoose from 'mongoose';
import Crop from '../models/Crop.js';
import Disease from '../models/Disease.js';
import Pesticide from '../models/Pesticide.js';
import Prediction from '../models/Prediction.js';
import User from '../models/User.js';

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
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid crop ID' });
    }
    const crop = await Crop.findById(id).populate({ path: 'commonDiseases', select: 'name type severity' });
    if (!crop) {
      return res.status(404).json({ error: 'Crop not found' });
    }
    res.json(crop);
  } catch (error) {
    next(error);
  }
};

export const getDiseasesByCropId = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid crop ID' });
    }
    const diseases = await Disease.find({ crop: id })
      .populate({ path: 'crop', select: 'name' })
      .populate({ path: 'recommendedPesticides', select: 'name type' });
    res.json(diseases);
  } catch (error) {
    next(error);
  }
};

export const getDiseases = async (req, res, next) => {
  try {
    const diseases = await Disease.find()
      .populate({ path: 'crop', select: 'name' })
      .populate({ path: 'recommendedPesticides', select: 'name type' });
    res.json(diseases);
  } catch (error) {
    next(error);
  }
};

export const getDiseaseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid disease ID' });
    }
    const disease = await Disease.findById(id)
      .populate({ path: 'crop', select: 'name' })
      .populate({ path: 'recommendedPesticides', select: 'name type' });
    if (!disease) {
      return res.status(404).json({ error: 'Disease not found' });
    }
    res.json(disease);
  } catch (error) {
    next(error);
  }
};

export const getPesticides = async (req, res, next) => {
  try {
    const pesticides = await Pesticide.find();
    res.json(pesticides);
  } catch (error) {
    next(error);
  }
};

export const getPesticideById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid pesticide ID' });
    }
    const pesticide = await Pesticide.findById(id);
    if (!pesticide) {
      return res.status(404).json({ error: 'Pesticide not found' });
    }
    res.json(pesticide);
  } catch (error) {
    next(error);
  }
};

export const getPredictions = async (req, res, next) => {
  try {
    const predictions = await Prediction.find()
      .sort({ createdAt: -1 })
      .populate({ path: 'user', select: 'name phone' })
      .populate({ path: 'cropType', select: 'name' })
      .populate({ path: 'predictedDisease', select: 'name type severity' });
    res.json(predictions);
  } catch (error) {
    next(error);
  }
};

export const getPredictionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid prediction ID' });
    }
    const prediction = await Prediction.findById(id)
      .populate({ path: 'user', select: 'name phone' })
      .populate({ path: 'cropType', select: 'name' })
      .populate({ path: 'predictedDisease', select: 'name type severity' });
    if (!prediction) {
      return res.status(404).json({ error: 'Prediction not found' });
    }
    res.json(prediction);
  } catch (error) {
    next(error);
  }
};

export const getMyPredictions = async (req, res, next) => {
  try {
    if (!req.user?.userId || !isValidObjectId(req.user.userId)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const predictions = await Prediction.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .populate({ path: 'user', select: 'name phone' })
      .populate({ path: 'cropType', select: 'name' })
      .populate({ path: 'predictedDisease', select: 'name type severity' });

    res.json(predictions);
  } catch (error) {
    next(error);
  }
};

export const createPrediction = async (req, res, next) => {
  try {
    const {
      imageUrl,
      cropType,
      symptoms,
      language,
      predictedDisease,
      confidence,
      aiResponse,
      isOffline
    } = req.body;

    if (!req.user?.userId || !isValidObjectId(req.user.userId)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!isValidObjectId(cropType) || !isValidObjectId(predictedDisease)) {
      return res.status(400).json({ error: 'Invalid cropType or predictedDisease ID' });
    }

    if (typeof confidence !== 'number' || confidence < 0 || confidence > 1) {
      return res.status(400).json({ error: 'Confidence must be a number between 0 and 1' });
    }

    const userRecord = await User.findById(req.user.userId);
    if (!userRecord) {
      return res.status(404).json({ error: 'User not found' });
    }

    const prediction = await Prediction.create({
      user: userRecord._id,
      imageUrl,
      cropType,
      symptoms,
      language,
      predictedDisease,
      confidence,
      aiResponse,
      isOffline: Boolean(isOffline)
    });

    userRecord.predictions.push(prediction._id);
    await userRecord.save();

    const populatedPrediction = await prediction
      .populate({ path: 'user', select: 'name phone' })
      .populate({ path: 'cropType', select: 'name' })
      .populate({ path: 'predictedDisease', select: 'name type severity' });

    res.status(201).json(populatedPrediction);
  } catch (error) {
    next(error);
  }
};
