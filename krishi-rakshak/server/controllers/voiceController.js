import axios from 'axios';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

export const transcribeVoice = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    const FormData = (await import('form-data')).default;
    const formData = new FormData();
    formData.append('audio', req.file.buffer, {
      filename: req.file.originalname || 'voice.webm',
      contentType: req.file.mimetype || 'audio/webm'
    });

    const response = await axios.post(`${AI_SERVICE_URL}/transcribe`, formData, {
      headers: formData.getHeaders(),
      timeout: 30000
    });

    res.json(response.data);
  } catch (error) {
    if (error.code === 'ECONNREFUSED' || error.response?.status >= 500) {
      return res.status(503).json({
        error: 'Voice service unavailable. Please use browser voice input.'
      });
    }
    next(error);
  }
};
