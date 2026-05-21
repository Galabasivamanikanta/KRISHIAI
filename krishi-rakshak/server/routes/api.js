import express from 'express';
import authRouter from './auth.js';
import cropRouter from './crops.js';
import pesticideRouter from './pesticides.js';
import predictRouter from './predict.js';
import voiceRouter from './voice.js';

const router = express.Router();

router.use('/auth', authRouter);
router.use(cropRouter);
router.use(pesticideRouter);
router.use(predictRouter);
router.use(voiceRouter);

export default router;
