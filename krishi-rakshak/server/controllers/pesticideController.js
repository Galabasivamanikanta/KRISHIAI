import mongoose from 'mongoose';
import Pesticide from '../models/Pesticide.js';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getPesticides = async (req, res, next) => {
  try {
    const pesticides = await Pesticide.find().populate({ path: 'targetDiseases', select: 'name type severity' });
    res.json(pesticides);
  } catch (error) {
    next(error);
  }
};

export const getPesticideById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid pesticide ID' });
    }

    const pesticide = await Pesticide.findById(req.params.id).populate({
      path: 'targetDiseases',
      select: 'name type severity crop',
      populate: { path: 'crop', select: 'name icon' }
    });

    if (!pesticide) {
      return res.status(404).json({ error: 'Pesticide not found' });
    }

    res.json(pesticide);
  } catch (error) {
    next(error);
  }
};
