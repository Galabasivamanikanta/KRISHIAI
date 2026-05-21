import { BookOpen, Camera, Mic, Sprout } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import LanguageSelector from '../components/LanguageSelector.jsx';
import { speechLanguageMap } from '../i18n/languages.js';

function Home() {
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();

  const speakGreeting = () => {
    const utterance = new SpeechSynthesisUtterance(t('greeting'));
    utterance.lang = speechLanguageMap[i18n.language] || 'en-IN';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  };

  return (
    <motion.section 
      className="glass-panel"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex justify-between items-start mb-8" variants={itemVariants}>
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sprout className="text-emerald-500" size={28} />
            <p className="text-brand font-bold text-lg tracking-wide uppercase">Krishi Rakshak</p>
          </div>
          <h1 className="heading-1">{t('greeting')}</h1>
          <p className="text-slate-500 mt-2 font-medium">Your AI Crop Assistant</p>
        </div>
        <div className="w-32">
          <LanguageSelector />
        </div>
      </motion.div>

      <motion.div className="grid gap-4 mt-8" variants={containerVariants}>
        <motion.button 
          type="button" 
          className="btn-primary" 
          onClick={() => navigate('/diagnose')}
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Camera size={28} />
          <span>{t('capture_photo')}</span>
        </motion.button>
        
        <motion.button 
          type="button" 
          className="btn-accent" 
          onClick={speakGreeting}
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Mic size={28} />
          <span>{t('speak_query')}</span>
        </motion.button>
        
        <motion.button 
          type="button" 
          className="btn-outline" 
          onClick={() => navigate('/library')}
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <BookOpen size={28} />
          <span>{t('crop_library')}</span>
        </motion.button>
      </motion.div>
    </motion.section>
  );
}

export default Home;
