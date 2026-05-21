import { Phone, Save, Volume2 } from 'lucide-react';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import CropDiseasesList from '../components/CropDiseasesList.jsx';
import DiseaseResultCard from '../components/DiseaseResultCard.jsx';
import PageCard from '../components/PageCard.jsx';
import PesticideCard from '../components/PesticideCard.jsx';
import useVoice from '../hooks/useVoice.js';
import { saveOfflinePrediction } from '../services/offlineDB.js';

function localText(field, language) {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[language] || field.en || '';
}

function Result() {
  const { t, i18n } = useTranslation();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { speak, speaking, stopSpeaking } = useVoice();

  useEffect(() => {
    if (!state) navigate('/diagnose');
  }, [state, navigate]);

  if (!state) return null;

  const crop = state.crop;
  const disease = state.disease || state.prediction?.predictedDisease;
  const allCropDiseases = state.allCropDiseases || [];
  const pesticides = state.pesticides || disease?.recommendedPesticides || [];
  const confidence = state.confidence ?? 0;
  const explanation = state.explanation || '';
  const uncertain = state.uncertain ?? confidence < 0.7;
  const isHealthy = state.isHealthy;
  const detectedCropName = state.detectedCropName || localText(crop?.name, i18n.language);
  const { imagePreview } = state;

  const buildSpeechText = () => {
    const cropLabel = detectedCropName;
    const diseaseName = disease ? localText(disease.name, i18n.language) : t('healthy_crop');
    const pct = confidence <= 1 ? (confidence * 100).toFixed(0) : confidence;
    const diseaseCount = allCropDiseases.length;
    return `${t('detected_crop')}: ${cropLabel}. ${t('disease_found')}: ${diseaseName}. ${t('confidence')}: ${pct} percent. ${t('all_crop_diseases')}: ${diseaseCount}.`;
  };

  const saveResult = async () => {
    await saveOfflinePrediction({
      crop: detectedCropName,
      disease: disease ? localText(disease.name, i18n.language) : t('healthy_crop'),
      confidence: confidence <= 1 ? (confidence * 100).toFixed(1) : confidence,
      timestamp: new Date().toISOString(),
      isOffline: false,
      synced: true,
    });
    toast.success(t('save_result'));
  };

  return (
    <div className="result-layout">
      <PageCard className="!mb-0">
        <div className="detected-crop-banner">
          <span className="text-4xl">{crop?.icon || '🌾'}</span>
          <div>
            <p className="text-sm font-bold uppercase text-slate-500">{t('detected_crop')}</p>
            <h2 className="heading-1 !text-2xl">{detectedCropName}</h2>
          </div>
        </div>

        {isHealthy ? (
          <div className="healthy-banner">
            <p>{t('healthy_crop_msg', { crop: detectedCropName })}</p>
          </div>
        ) : (
          disease && (
            <DiseaseResultCard
              disease={disease}
              confidence={confidence}
              explanation={explanation}
              uncertain={uncertain}
              language={i18n.language}
              imagePreview={imagePreview}
            />
          )
        )}
      </PageCard>

      {allCropDiseases.length > 0 && (
        <PageCard className="!mb-0">
          <CropDiseasesList
            crop={crop}
            diseases={allCropDiseases}
            primaryDiseaseId={disease?._id}
            language={i18n.language}
          />
        </PageCard>
      )}

      {!isHealthy && pesticides.length > 0 && (
        <PageCard className="!mb-0">
          <h2 className="heading-2 mb-4">{t('pesticide_recommendation')}</h2>
          <div className="pesticide-grid">
            {pesticides.map((pesticide) => (
              <PesticideCard
                key={pesticide._id || pesticide.name}
                pesticide={pesticide}
                language={i18n.language}
              />
            ))}
          </div>
        </PageCard>
      )}

      <div className="result-actions-col result-actions">
        <button
          type="button"
          className={`btn-accent w-full ${speaking ? 'speaking' : ''}`}
          onClick={() => (speaking ? stopSpeaking() : speak(buildSpeechText()))}
        >
          <Volume2 size={22} />
          <span>{t('listen_result')}</span>
        </button>
        <button type="button" className="btn-primary w-full" onClick={saveResult}>
          <Save size={22} />
          <span>{t('save_result')}</span>
        </button>
        <a className="btn-danger w-full" href="tel:18001801551">
          <Phone size={22} />
          <span>{t('expert_help')} — 1800-180-1551</span>
        </a>
      </div>
    </div>
  );
}

export default Result;
