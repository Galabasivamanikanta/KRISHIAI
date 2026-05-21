import express from 'express';
import {
  getCropById,
  getCrops,
  getDiseaseById,
  getDiseases,
  getDiseasesByCropId,
  syncAll
} from '../controllers/cropController.js';

const router = express.Router();

router.get('/sync/all', syncAll);
router.get('/crops', getCrops);
router.get('/crops/:id', getCropById);
router.get('/crops/:id/diseases', getDiseasesByCropId);
router.get('/diseases', getDiseases);
router.get('/diseases/:id', getDiseaseById);

export default router;
