import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import PageCard from '../components/PageCard.jsx';
import useOffline from '../hooks/useOffline.js';
import { getOfflineCrops, getOfflineDiseasesByCrop, syncAllData } from '../services/offlineDB.js';

function localText(field, language) {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[language] || field.en || '';
}

function CropLibrary() {
  const { i18n, t } = useTranslation();
  const { online } = useOffline();
  const [search, setSearch] = useState('');
  const [storedCrops, setStoredCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [diseases, setDiseases] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function loadCrops() {
      setLoading(true);
      try {
        if (navigator.onLine) await syncAllData();
        const crops = await getOfflineCrops();
        if (mounted) setStoredCrops(crops);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadCrops();
    return () => { mounted = false; };
  }, [online]);

  const crops = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return storedCrops;
    return storedCrops.filter((c) =>
      localText(c.name, i18n.language).toLowerCase().includes(q)
    );
  }, [i18n.language, search, storedCrops]);

  const toggleCrop = async (crop) => {
    const id = String(crop.id || crop._id);
    if (expandedId === id) {
      setExpandedId(null);
      setDiseases([]);
      return;
    }
    setExpandedId(id);
    setDiseases(await getOfflineDiseasesByCrop(id));
  };

  return (
    <PageCard>
      {!online && <p className="subtitle">{t('no_internet_msg')}</p>}

      <label className="search-box">
        <Search size={22} aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('search_placeholder')}
          aria-label={t('search_placeholder')}
        />
      </label>

      {loading ? (
        <LoadingSpinner />
      ) : crops.length === 0 ? (
        <div className="empty-state">
          <p>{t('no_history')}</p>
        </div>
      ) : (
        <div className="crop-grid">
          {crops.map((crop) => {
            const id = String(crop.id || crop._id);
            const expanded = expandedId === id;
            return (
              <article
                key={id}
                className={`crop-card ${expanded ? 'expanded' : ''}`}
                onClick={() => toggleCrop(crop)}
                onKeyDown={(e) => e.key === 'Enter' && toggleCrop(crop)}
                role="button"
                tabIndex={0}
              >
                <span className="crop-emoji">{crop.icon}</span>
                <h2 className="font-bold text-base leading-tight">
                  {localText(crop.name, i18n.language)}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {Array.isArray(crop.season) ? crop.season.join(' · ') : crop.season}
                </p>
                {expanded && (
                  <div className="mt-3 pt-3 border-t border-slate-200 text-sm">
                    <p>{localText(crop.careGuide, i18n.language)}</p>
                    {diseases.length > 0 && (
                      <ul className="mt-2 space-y-1 font-semibold text-green-800">
                        {diseases.slice(0, 5).map((d) => (
                          <li key={d.id || d._id}>• {localText(d.name, i18n.language)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </PageCard>
  );
}

export default CropLibrary;
