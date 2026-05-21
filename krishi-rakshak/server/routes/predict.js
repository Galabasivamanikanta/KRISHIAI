import express from 'express';
import multer from 'multer';
import {
  createPrediction,
  getPredictionById,
  getPredictionHistory,
  getPredictions,
  predictDisease
} from '../controllers/predictController.js';
import { authenticate, optionalAuth } from '../middleware/authMiddleware.js';
import { predictLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.post('/predict', predictLimiter, optionalAuth, upload.single('image'), predictDisease);
router.get('/predictions/history', authenticate, getPredictionHistory);
router.get('/users/me/predictions', authenticate, getPredictionHistory);
router.get('/predictions', getPredictions);
router.get('/predictions/:id', getPredictionById);
router.post('/predictions', authenticate, createPrediction);

export default router;
