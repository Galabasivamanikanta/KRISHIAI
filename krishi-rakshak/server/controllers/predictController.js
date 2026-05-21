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

const PLANTVILLAGE_TO_SEED = {
  'corn (maize)': 'Maize',
  'corn': 'Maize',
  'pepper, bell': 'Chilli',
  'pepper': 'Chilli',
  'cherry (including sour)': 'Cherry',
  'cherry': 'Cherry',
};

function parseMaybeNumber(value, fallback = 0.85) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function resolveCropByDetectedName(cropNameEn) {
  if (!cropNameEn) return null;

  const normalized = cropNameEn.trim();
  const alias = PLANTVILLAGE_TO_SEED[normalized.toLowerCase()] || normalized;

  let crop = await Crop.findOne({
    'name.en': { $regex: new RegExp(`^${escapeRegex(alias)}$`, 'i') },
  });

  if (!crop) {
    crop = await Crop.findOne({
      'name.en': { $regex: new RegExp(escapeRegex(alias.split(' ')[0]), 'i') },
    });
  }

  if (!crop) {
    const all = await Crop.find();
    crop = all.find((c) => {
      const en = c.name?.en || c.name?.get?.('en') || '';
      return en.toLowerCase().includes(alias.toLowerCase().split(' ')[0]);
    });
  }

  return crop || null;
}

async function getAllDiseasesForCrop(cropId) {
  return Disease.find({ crop: cropId })
    .populate({
      path: 'recommendedPesticides',
      select: 'name localName type dosage applicationMethod safetyPrecautions priceRange organicAlternative',
    })
    .sort({ 'name.en': 1 });
}

async function resolvePrimaryDisease(crop, aiResult) {
  const nameEn = aiResult.disease_name_en || aiResult.disease || '';
  const cleaned = String(nameEn).replace(/—/g, '-').replace(/___/g, ' ').replace(/_/g, ' ').trim();

  if (aiResult.is_healthy || /healthy/i.test(cleaned)) {
    return null;
  }

  const words = cleaned.split(/\s+/).filter((w) => w.length > 2 && !/healthy/i.test(w));
  const searchTerm = words.slice(-3).join(' ') || cleaned;

  let disease = await Disease.findOne({
    crop: crop._id,
    'name.en': { $regex: new RegExp(escapeRegex(searchTerm), 'i') },
  });

  if (!disease) {
    disease = await Disease.findOne({
      crop: crop._id,
      'name.en': { $regex: new RegExp(escapeRegex(cleaned), 'i') },
    });
  }

  if (!disease) {
    disease = await Disease.findOne({ crop: crop._id });
  }

  return disease;
}

async function populatePrediction(prediction) {
  return prediction.populate([
    { path: 'user', select: 'name phone village district state preferredLanguage' },
    { path: 'cropType', select: 'name icon scientificName' },
    {
      path: 'predictedDisease',
      select: 'name type severity symptoms cause organicRemedies preventionTips recommendedPesticides',
      populate: {
        path: 'recommendedPesticides',
        select: 'name localName type dosage applicationMethod safetyPrecautions priceRange organicAlternative',
      },
    },
  ]);
}

async function callAiService({ file, language, imageBase64 }) {
  const FormData = (await import('form-data')).default;
  const formData = new FormData();

  if (file) {
    formData.append('file', file.buffer, {
      filename: file.originalname || 'crop-image.jpg',
      contentType: file.mimetype || 'image/jpeg',
    });
  } else if (imageBase64) {
    formData.append('image_base64', imageBase64);
  }

  formData.append('language', language || 'en');

  const response = await axios.post(`${AI_SERVICE_URL}/predict`, formData, {
    headers: formData.getHeaders(),
    timeout: 30000,
  });

  return response.data;
}

/** Image-only: farmer sends photo → detect crop + disease + list all crop diseases */
export const predictDisease = async (req, res, next) => {
  try {
    if (!req.file && !req.body?.image) {
      return res.status(400).json({ error: 'Image is required. Take a photo or upload from gallery.' });
    }

    const { language = 'en', image: imageBase64 } = req.body;

    let aiResult;
    try {
      aiResult = await callAiService({
        file: req.file,
        language,
        imageBase64,
      });
    } catch (error) {
      console.error('AI service error:', error.message);
      return res.status(502).json({
        error: 'AI service unavailable. Start ai-service on port 8000.',
        detail: error.message,
      });
    }

    const detectedCropName = aiResult.crop_name || aiResult.cropName;
    const crop = await resolveCropByDetectedName(detectedCropName);

    if (!crop) {
      return res.status(404).json({
        error: `Crop "${detectedCropName}" not found in database. Run npm run seed.`,
        aiResult,
      });
    }

    const allCropDiseases = await getAllDiseasesForCrop(crop._id);
    const primaryDisease = await resolvePrimaryDisease(crop, aiResult);

    let pesticides = [];
    if (primaryDisease) {
      await primaryDisease.populate({
        path: 'recommendedPesticides',
        select: 'name localName type dosage applicationMethod safetyPrecautions priceRange organicAlternative',
      });
      pesticides = primaryDisease.recommendedPesticides || [];
    }

    const causeText = primaryDisease?.cause?.en || primaryDisease?.cause?.get?.('en') || '';
    let explanation = await translateText(aiResult.explanation || causeText, language);

    if (aiResult.is_healthy) {
      explanation = await translateText(
        `Good news! Your ${detectedCropName} looks healthy. Below are common diseases to watch for on this crop.`,
        language,
      );
    }

    const confidence = parseMaybeNumber(aiResult.confidence);

    const prediction = await Prediction.create({
      user: req.user?.userId || null,
      imageUrl: req.file ? `uploaded:${req.file.originalname}` : '',
      cropType: crop._id,
      symptoms: '',
      language,
      predictedDisease: primaryDisease?._id || null,
      confidence,
      aiResponse: {
        ...aiResult,
        detectedCropName,
        explanation,
        uncertain: Boolean(aiResult.uncertain || confidence < 0.7),
        mode: 'image_only',
      },
      isOffline: false,
    });

    if (req.user?.userId) {
      await User.findByIdAndUpdate(req.user.userId, { $push: { predictions: prediction._id } });
    }

    const populatedPrediction = await populatePrediction(prediction);

    res.status(201).json({
      prediction: populatedPrediction,
      crop,
      detectedCropName,
      disease: primaryDisease,
      allCropDiseases,
      pesticides,
      confidence,
      explanation,
      isHealthy: Boolean(aiResult.is_healthy),
      uncertain: confidence < 0.7 || Boolean(aiResult.uncertain),
      topPredictions: aiResult.top_predictions || [],
      mode: 'image_only',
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
      isOffline,
    } = req.body;

    if (!req.user?.userId || !isValidObjectId(req.user.userId)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!isValidObjectId(cropType)) {
      return res.status(400).json({ error: 'Invalid cropType ID' });
    }

    const confidenceNumber = parseMaybeNumber(confidence, Number.NaN);
    if (!Number.isFinite(confidenceNumber) || confidenceNumber < 0 || confidenceNumber > 1) {
      return res.status(400).json({ error: 'Confidence must be between 0 and 1' });
    }

    const prediction = await Prediction.create({
      user: req.user.userId,
      imageUrl,
      cropType,
      symptoms: symptoms || '',
      language,
      predictedDisease: isValidObjectId(predictedDisease) ? predictedDisease : null,
      confidence: confidenceNumber,
      aiResponse,
      isOffline: Boolean(isOffline),
    });

    res.status(201).json(await populatePrediction(prediction));
  } catch (error) {
    next(error);
  }
};

export const getPredictions = async (req, res, next) => {
  try {
    const predictions = await Prediction.find()
      .sort({ createdAt: -1 })
      .populate({ path: 'cropType', select: 'name icon' })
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
      .populate({ path: 'cropType', select: 'name icon' })
      .populate({ path: 'predictedDisease', select: 'name type severity' });
    if (!prediction) return res.status(404).json({ error: 'Not found' });
    res.json(prediction);
  } catch (error) {
    next(error);
  }
};

export const getPredictionHistory = async (req, res, next) => {
  try {
    if (!req.user?.userId) return res.status(401).json({ error: 'Unauthorized' });
    const predictions = await Prediction.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .populate({ path: 'cropType', select: 'name icon' })
      .populate({ path: 'predictedDisease', select: 'name type severity' });
    res.json(predictions);
  } catch (error) {
    next(error);
  }
};
