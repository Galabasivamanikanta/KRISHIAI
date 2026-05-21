import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import useOffline from '../hooks/useOffline.js';
import { getOfflineCrops, syncAllData } from '../services/offlineDB.js';

const fallbackCrops = [
  { id: 'rice-fallback', icon: '🌾', name: { en: 'Rice' }, season: ['Kharif', 'Rabi'], careGuide: { en: 'Use clean seed, standing water control, and weekly field checks.' } },
  { id: 'wheat-fallback', icon: '🌾', name: { en: 'Wheat' }, season: ['Rabi'], careGuide: { en: 'Keep proper spacing and avoid late irrigation during disease weather.' } },
  { id: 'cotton-fallback', icon: '🧵', name: { en: 'Cotton' }, season: ['Kharif'], careGuide: { en: 'Use traps, watch sucking pests, and remove infected leaves.' } },
  { id: 'tomato-fallback', icon: '🍅', name: { en: 'Tomato' }, season: ['Rabi', 'Zaid'], careGuide: { en: 'Stake plants, avoid leaf wetness, and rotate crops.' } }
];

function localText(field, language) {
  return field?.[language] || field?.en || '';
}

function CropLibrary() {
  const { i18n, t } = useTranslation();
  const { online } = useOffline();
  const [search, setSearch] = useState('');
  const [storedCrops, setStoredCrops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadCrops() {
      setLoading(true);
      try {
        if (navigator.onLine) {
          await syncAllData();
        }
        const crops = await getOfflineCrops();
        if (mounted) {
          setStoredCrops(crops.length > 0 ? crops : fallbackCrops);
        }
      } catch (error) {
        if (mounted) {
          setStoredCrops(fallbackCrops);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadCrops();

    return () => {
      mounted = false;
    };
  }, [online]);

  const crops = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return storedCrops;
    return storedCrops.filter((crop) => localText(crop.name, i18n.language).toLowerCase().includes(query));
  }, [i18n.language, search, storedCrops]);

  return (
    <section className="screen">
      <h1>{t('crop_library')}</h1>
      {!online && <p className="assist-text">{t('no_internet_msg')}</p>}
      <label className="search-box">
        <Search size={26} />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('search_placeholder')}
        />
      </label>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="crop-grid">
          {crops.map((crop) => (
            <article key={crop.id || crop._id} className="crop-card">
              <span>{crop.icon}</span>
              <h2>{localText(crop.name, i18n.language)}</h2>
              <p>{Array.isArray(crop.season) ? crop.season.join(', ') : crop.season}</p>
              <p>{localText(crop.careGuide, i18n.language)}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default CropLibrary;
