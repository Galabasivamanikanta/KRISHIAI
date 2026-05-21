import express from 'express';
import { getPesticideById, getPesticides } from '../controllers/pesticideController.js';

const router = express.Router();

router.get('/pesticides', getPesticides);
router.get('/pesticides/:id', getPesticideById);

export default router;
