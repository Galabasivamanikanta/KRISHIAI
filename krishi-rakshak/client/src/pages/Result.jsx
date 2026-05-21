import { Phone, Save, Volume2, ShieldAlert, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { saveOfflinePrediction } from '../services/offlineDB.js';

import { useEffect } from 'react';

function Result() {
  const { t } = useTranslation();
  const { state } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!state) {
      navigate('/diagnose');
    }
  }, [state, navigate]);

  if (!state) return null;

  const { disease, confidence, imagePreview } = state;
  const numConfidence = parseFloat(confidence);
  
  const isHealthy = disease.toLowerCase().includes('healthy');
  const severityLevel = isHealthy ? 'healthy' : (numConfidence < 70 ? 'low' : 'high');

  const speakResult = () => {
    const text = `${t('disease_found')}: ${disease}. ${t('confidence')}: ${confidence} percent.`;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };

  const saveResult = async () => {
    await saveOfflinePrediction({
      crop: disease.split('-')[0]?.trim() || 'Unknown',
      disease,
      confidence,
      timestamp: new Date().toISOString(),
      isOffline: true,
      synced: false
    });
    toast.success(t('save_result'));
  };

  return (
    <motion.section 
      className="glass-panel mb-24"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className="heading-1 mb-6 text-center">{t('result')}</h1>
      
      {imagePreview && (
        <div className="mb-6 flex justify-center">
          <img src={imagePreview} alt="Crop" className="max-h-48 rounded-2xl shadow-lg border-4 border-white/50" />
        </div>
      )}

      <article className="bg-white/60 rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
        <div className="flex items-center gap-3 mb-2">
          {isHealthy ? <ShieldCheck className="text-emerald-500" size={32} /> : <ShieldAlert className="text-amber-500" size={32} />}
          <h2 className="heading-2">{disease}</h2>
        </div>
        
        <div className="flex flex-wrap gap-3 my-4">
          <span className="modern-badge bg-emerald-100 text-emerald-700">
            {t('confidence')}: {confidence}%
          </span>
          {!isHealthy && (
            <span className={`modern-badge ${severityLevel === 'high' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
              Severity: {severityLevel.toUpperCase()}
            </span>
          )}
        </div>
        
        {!isHealthy && (
          <div className="mt-6 p-4 bg-amber-50 rounded-2xl border border-amber-100">
            <h3 className="heading-3 text-amber-800 mb-2">{t('pesticide_recommendation') || 'Recommendation'}</h3>
            <p className="text-amber-900 mb-2"><strong>Standard Treatment:</strong> Consult local agricultural extension for specific fungicides/pesticides for {disease}.</p>
            <p className="text-amber-900"><strong>Organic Alt:</strong> Neem oil spray or copper-based fungicides often help manage early symptoms.</p>
          </div>
        )}
      </article>

      <div className="flex flex-col gap-4">
        <motion.button 
          type="button" 
          className="btn-accent" 
          onClick={speakResult}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Volume2 size={24} />
          <span>{t('listen_result')}</span>
        </motion.button>
        
        <motion.button 
          type="button" 
          className="btn-primary" 
          onClick={saveResult}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Save size={24} />
          <span>{t('save_result')}</span>
        </motion.button>
        
        <motion.a 
          className="action-btn bg-white border-2 border-red-500 text-red-600 hover:bg-red-50" 
          href="tel:18001801551"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Phone size={24} />
          <span>{t('helpline')} 1800-180-1551</span>
        </motion.a>
      </div>
    </motion.section>
  );
}

export default Result;
