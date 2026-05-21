import express from 'express';
import multer from 'multer';
import { transcribeVoice } from '../controllers/voiceController.js';
import { predictLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

router.post('/voice/transcribe', predictLimiter, upload.single('audio'), transcribeVoice);

export default router;
