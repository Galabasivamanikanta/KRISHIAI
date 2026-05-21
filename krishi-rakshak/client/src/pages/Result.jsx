import { Phone, Save, Volume2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { saveOfflinePrediction } from '../services/offlineDB.js';

function Result() {
  const { t } = useTranslation();
  const { state } = useLocation();
  const crop = state?.crop || 'Rice';
  const disease = `${crop} Leaf Spot`;
  const confidence = 72;
  const severity = confidence < 70 ? t('severity_low') : t('severity_medium');

  const speakResult = () => {
    const text = `${t('disease_found')}: ${disease}. ${t('confidence')}: ${confidence} percent. ${t('pesticide_recommendation')}: Mancozeb.`;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };

  const saveResult = async () => {
    await saveOfflinePrediction({
      crop,
      disease,
      confidence,
      symptoms: state?.symptoms || '',
      timestamp: new Date().toISOString(),
      isOffline: true,
      synced: true
    });
    toast.success(t('save_result'));
  };

  return (
    <section className="screen">
      <h1>{t('result')}</h1>
      <article className="result-card">
        <p className="label-text">{t('disease_found')}</p>
        <h2>{disease}</h2>
        <div className="result-row">
          <span className="confidence-badge">{t('confidence')}: {confidence}%</span>
          <span className="severity-badge">🟡 {severity}</span>
        </div>
        <p><strong>{t('cause')}:</strong> Humid weather and infected leaves can spread this disease quickly.</p>
        <div className="pesticide-box">
          <h3>{t('pesticide_recommendation')}</h3>
          <p><strong>Mancozeb 75 WP</strong></p>
          <p>{t('dosage')}: 2.5 g per liter of water</p>
          <p>{t('organic_alt')}: Neem oil spray</p>
        </div>
      </article>

      <div className="stack-actions">
        <button type="button" className="large-button yellow-button" onClick={speakResult}>
          <Volume2 size={30} />
          <span>🔊 {t('listen_result')}</span>
        </button>
        <button type="button" className="large-button green-button" onClick={saveResult}>
          <Save size={30} />
          <span>📋 {t('save_result')}</span>
        </button>
        <a className="large-button red-button" href="tel:18001801551">
          <Phone size={30} />
          <span>{t('helpline')} 1800-180-1551</span>
        </a>
      </div>
    </section>
  );
}

export default Result;
