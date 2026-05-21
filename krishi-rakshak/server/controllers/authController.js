import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || process.env.JWT_SEC || 'supersecret_jwt_key';

export const register = async (req, res, next) => {
  try {
    const { phone, name, village, district, state, preferredLanguage, password } = req.body;

    if (!phone || !name || !village || !district || !state || !password) {
      return res.status(400).json({ error: 'phone, name, village, district, state and password are required' });
    }

    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this phone number already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      phone,
      name,
      village,
      district,
      state,
      preferredLanguage: preferredLanguage || 'te',
      passwordHash
    });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      token,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        village: user.village,
        district: user.district,
        state: user.state,
        preferredLanguage: user.preferredLanguage
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ error: 'phone and password are required' });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(400).json({ error: 'Invalid phone or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid phone or password' });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        village: user.village,
        district: user.district,
        state: user.state,
        preferredLanguage: user.preferredLanguage
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await User.findById(req.user.userId)
      .select('-passwordHash')
      .populate({ path: 'predictions', options: { sort: { createdAt: -1 } } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
};
