import axios from 'axios';
import mongoose from 'mongoose';
import Crop from '../models/Crop.js';
import Disease from '../models/Disease.js';
import Pesticide from '../models/Pesticide.js';
import Prediction from '../models/Prediction.js';
import User from '../models/User.js';
import { translateText } from '../utils/translate.js';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

function parseMaybeNumber(value, fallback = 0.85) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

async function populatePrediction(prediction) {
  return prediction.populate([
    { path: 'user', select: 'name phone village district state preferredLanguage' },
    { path: 'cropType', select: 'name icon scientificName' },
    {
      path: 'predictedDisease',
      select: 'name type severity symptoms cause organicRemedies preventionTips recommendedPesticides',
      populate: { path: 'recommendedPesticides', select: 'name localName type dosage applicationMethod safetyPrecautions priceRange organicAlternative' }
    }
  ]);
}

async function callAiService({ file, cropType, symptoms, language, imageBase64 }) {
  const FormData = (await import('form-data')).default;
  const formData = new FormData();

  if (file) {
    formData.append('image', file.buffer, {
      filename: file.originalname || 'crop-image.jpg',
      contentType: file.mimetype || 'image/jpeg'
    });
  } else if (imageBase64) {
    formData.append('image_base64', imageBase64);
  }

  formData.append('crop_type', cropType);
  formData.append('symptoms', symptoms || '');
  formData.append('language', language || 'en');

  const response = await axios.post(`${AI_SERVICE_URL}/predict`, formData, {
    headers: formData.getHeaders(),
    timeout: 20000
  });

  return response.data;
}

async function fallbackPrediction(cropType) {
  const disease = await Disease.findOne({ crop: cropType }).populate('recommendedPesticides');
  if (!disease) {
    const error = new Error('No disease data available for this crop');
    error.statusCode = 404;
    throw error;
  }

  return {
    disease_id: disease._id.toString(),
    confidence: 0.72,
    pesticide_ids: disease.recommendedPesticides.map((pesticide) => pesticide._id.toString()),
    explanation: 'AI service is not reachable. Showing the closest saved crop disease guidance from the local database.',
    uncertain: false,
    source: 'server-fallback'
  };
}

export const predictDisease = async (req, res, next) => {
  try {
    const { cropType, symptoms = '', language = 'en', image: imageBase64 } = req.body;

    if (!cropType || !isValidObjectId(cropType)) {
      return res.status(400).json({ error: 'Valid cropType is required' });
    }

    const crop = await Crop.findById(cropType);
    if (!crop) {
      return res.status(404).json({ error: 'Crop not found' });
    }

    let aiResult;
    try {
      aiResult = await callAiService({
        file: req.file,
        cropType,
        symptoms,
        language,
        imageBase64
      });
    } catch (error) {
      aiResult = await fallbackPrediction(cropType);
    }

    const diseaseId = aiResult.disease_id || aiResult.diseaseId || aiResult.predictedDisease;
    if (!diseaseId || !isValidObjectId(diseaseId)) {
      return res.status(502).json({ error: 'AI service returned an invalid disease result' });
    }

    const disease = await Disease.findById(diseaseId).populate({
      path: 'recommendedPesticides',
      select: 'name localName type dosage applicationMethod safetyPrecautions priceRange organicAlternative'
    });

    if (!disease) {
      return res.status(404).json({ error: 'Predicted disease not found in database' });
    }

    const pesticideIds = Array.isArray(aiResult.pesticide_ids) && aiResult.pesticide_ids.length > 0
      ? aiResult.pesticide_ids.filter(isValidObjectId)
      : disease.recommendedPesticides.map((pesticide) => pesticide._id);

    const pesticides = await Pesticide.find({ _id: { $in: pesticideIds } });
    const explanation = await translateText(aiResult.explanation || disease.cause.en, language);
    const confidence = parseMaybeNumber(aiResult.confidence);

    const prediction = await Prediction.create({
      user: req.user?.userId || null,
      imageUrl: req.file ? `uploaded:${req.file.originalname}` : '',
      cropType: crop._id,
      symptoms,
      language,
      predictedDisease: disease._id,
      confidence,
      aiResponse: {
        ...aiResult,
        explanation,
        uncertain: Boolean(aiResult.uncertain || confidence < 0.7)
      },
      isOffline: false
    });

    if (req.user?.userId) {
      await User.findByIdAndUpdate(req.user.userId, { $push: { predictions: prediction._id } });
    }

    const populatedPrediction = await populatePrediction(prediction);
    res.status(201).json({
      prediction: populatedPrediction,
      disease,
      pesticides,
      confidence,
      explanation,
      uncertain: confidence < 0.7 || Boolean(aiResult.uncertain)
    });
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

    const confidenceNumber = parseMaybeNumber(confidence, Number.NaN);
    if (!Number.isFinite(confidenceNumber) || confidenceNumber < 0 || confidenceNumber > 1) {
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
      confidence: confidenceNumber,
      aiResponse,
      isOffline: Boolean(isOffline)
    });

    userRecord.predictions.push(prediction._id);
    await userRecord.save();

    res.status(201).json(await populatePrediction(prediction));
  } catch (error) {
    next(error);
  }
};

export const getPredictions = async (req, res, next) => {
  try {
    const predictions = await Prediction.find()
      .sort({ createdAt: -1 })
      .populate({ path: 'user', select: 'name phone' })
      .populate({ path: 'cropType', select: 'name icon scientificName' })
      .populate({ path: 'predictedDisease', select: 'name type severity' });
    res.json(predictions);
  } catch (error) {
    next(error);
  }
};

export const getPredictionById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid prediction ID' });
    }

    const prediction = await Prediction.findById(req.params.id)
      .populate({ path: 'user', select: 'name phone' })
      .populate({ path: 'cropType', select: 'name icon scientificName' })
      .populate({ path: 'predictedDisease', select: 'name type severity symptoms cause recommendedPesticides' });

    if (!prediction) {
      return res.status(404).json({ error: 'Prediction not found' });
    }

    res.json(prediction);
  } catch (error) {
    next(error);
  }
};

export const getPredictionHistory = async (req, res, next) => {
  try {
    if (!req.user?.userId || !isValidObjectId(req.user.userId)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const predictions = await Prediction.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .populate({ path: 'cropType', select: 'name icon scientificName' })
      .populate({ path: 'predictedDisease', select: 'name type severity' });

    res.json(predictions);
  } catch (error) {
    next(error);
  }
};
