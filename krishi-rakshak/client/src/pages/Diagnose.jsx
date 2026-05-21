import { Camera, ImagePlus, Mic, Search, ScanLine } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useOffline from '../hooks/useOffline.js';
import { predictDiseaseFastAPI } from '../services/api.js';

function Diagnose() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { online } = useOffline();
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const analyze = async (event) => {
    event.preventDefault();
    if (!imageFile) {
      toast.error('Please upload an image first.');
      return;
    }
    
    setLoading(true);
    try {
      const result = await predictDiseaseFastAPI(imageFile);
      navigate('/result', {
        state: {
          disease: result.disease,
          confidence: (result.confidence * 100).toFixed(1),
          rawClass: result.raw_class,
          imagePreview
        }
      });
    } catch (error) {
      console.error(error);
      toast.error('Failed to analyze image. Ensure AI Service is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section 
      className="glass-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1 className="heading-1 mb-2">{t('camera')}</h1>
      <p className="text-slate-500 font-medium mb-6">
        {online ? t('camera_permission') : t('no_internet_msg')}
      </p>

      <form className="flex flex-col gap-6" onSubmit={analyze}>
        <div className="relative border-4 border-dashed border-emerald-300 rounded-3xl p-8 bg-emerald-50/50 flex flex-col items-center justify-center text-center overflow-hidden">
          {loading && <div className="camera-scanner" />}
          
          {imagePreview ? (
            <img src={imagePreview} alt="Preview" className="max-h-64 rounded-xl object-cover shadow-md z-10" />
          ) : (
            <motion.div 
              className="flex flex-col items-center text-emerald-600"
              whileHover={{ scale: 1.05 }}
            >
              <Camera size={64} className="mb-4 opacity-80" />
              <p className="font-semibold text-lg">{t('photo_from_gallery')}</p>
            </motion.div>
          )}

          <label className="absolute inset-0 w-full h-full cursor-pointer z-20">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
              disabled={loading}
            />
          </label>
        </div>

        <motion.button 
          type="submit" 
          className="btn-primary"
          disabled={loading || !imageFile}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {loading ? (
            <ScanLine size={28} className="animate-pulse-slow" />
          ) : (
            <Search size={28} />
          )}
          <span>{loading ? 'Analyzing with AI...' : t('analyze')}</span>
        </motion.button>
      </form>
    </motion.section>
  );
}

export default Diagnose;
