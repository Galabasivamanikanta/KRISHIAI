import { Camera, ImagePlus, Mic, Search } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useOffline from '../hooks/useOffline.js';

const crops = [
  'Rice',
  'Wheat',
  'Cotton',
  'Sugarcane',
  'Maize',
  'Tomato',
  'Onion',
  'Potato',
  'Chilli',
  'Turmeric'
];

function Diagnose() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { online } = useOffline();
  const [crop, setCrop] = useState(crops[0]);
  const [symptoms, setSymptoms] = useState('');
  const [imageName, setImageName] = useState('');

  const analyze = (event) => {
    event.preventDefault();
    navigate('/result', {
      state: {
        crop,
        symptoms,
        imageName
      }
    });
  };

  return (
    <section className="screen">
      <h1>{t('camera')}</h1>
      <p className="assist-text">{online ? t('camera_permission') : t('no_internet_msg')}</p>

      <form className="farmer-form" onSubmit={analyze}>
        <div className="camera-panel">
          <Camera size={56} />
          <p>{imageName || t('photo_from_gallery')}</p>
          <label className="large-file-button">
            <ImagePlus size={30} />
            <span>{t('photo_from_gallery')}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setImageName(event.target.files?.[0]?.name || '')}
            />
          </label>
        </div>

        <label>
          {t('select_crop')}
          <select value={crop} onChange={(event) => setCrop(event.target.value)}>
            {crops.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          {t('symptoms')}
          <textarea
            value={symptoms}
            onChange={(event) => setSymptoms(event.target.value)}
            placeholder={t('optional_symptoms')}
            rows="4"
          />
        </label>

        <button type="button" className="large-button yellow-button" onClick={() => setSymptoms(t('optional_symptoms'))}>
          <Mic size={30} />
          <span>🎤 {t('speak_query')}</span>
        </button>

        <button type="submit" className="large-button green-button">
          <Search size={30} />
          <span>{t('analyze')}</span>
        </button>
      </form>
    </section>
  );
}

export default Diagnose;
