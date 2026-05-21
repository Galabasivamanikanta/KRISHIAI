import { BookOpen, Camera, Mic, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PageCard from '../components/PageCard.jsx';
import useVoice from '../hooks/useVoice.js';

function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { speak } = useVoice();

  const features = [
    {
      icon: Camera,
      label: t('capture_photo'),
      desc: t('camera_permission'),
      path: '/diagnose',
      variant: 'btn-primary',
    },
    {
      icon: Mic,
      label: t('speak_query'),
      desc: t('app_tagline'),
      action: () => speak(t('greeting')),
      variant: 'btn-accent',
    },
    {
      icon: BookOpen,
      label: t('crop_library'),
      desc: t('search_placeholder'),
      path: '/library',
      variant: 'btn-outline',
    },
  ];

  return (
    <div className="home-page">
      <div className="hero-banner">
        <div className="flex items-center gap-2 mb-2 opacity-90">
          <Sparkles size={20} />
          <span className="text-sm font-bold uppercase tracking-wide">AI Powered</span>
        </div>
        <h1 className="heading-1">{t('greeting')}</h1>
        <p className="subtitle">{t('photo_only_hint')}</p>
      </div>

      <PageCard>
        <h2 className="heading-2 mb-4">Quick actions</h2>
        <div className="home-hero-grid">
          {features.map(({ icon: Icon, label, desc, path, action, variant }, i) => (
            <motion.button
              key={label}
              type="button"
              className={`home-feature-card ${variant}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => (action ? action() : navigate(path))}
            >
              <Icon size={36} strokeWidth={2} />
              <span className="font-extrabold text-lg leading-tight">{label}</span>
              <span className="text-sm font-medium opacity-80 line-clamp-2">{desc}</span>
            </motion.button>
          ))}
        </div>
      </PageCard>
    </div>
  );
}

export default Home;
