import { BookOpen, Camera, Mic } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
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

  return (
    <section className="screen home-screen">
      <div className="top-row">
        <div>
          <p className="brand-text">Krishi Rakshak</p>
          <h1>{t('greeting')}</h1>
        </div>
        <LanguageSelector />
      </div>

      <div className="action-grid">
        <button type="button" className="big-action green-action" onClick={() => navigate('/diagnose')}>
          <Camera size={38} />
          <span>📷 {t('capture_photo')}</span>
        </button>
        <button type="button" className="big-action yellow-action" onClick={speakGreeting}>
          <Mic size={38} />
          <span>🎤 {t('speak_query')}</span>
        </button>
        <button type="button" className="big-action green-action" onClick={() => navigate('/library')}>
          <BookOpen size={38} />
          <span>📚 {t('crop_library')}</span>
        </button>
      </div>
    </section>
  );
}

export default Home;
