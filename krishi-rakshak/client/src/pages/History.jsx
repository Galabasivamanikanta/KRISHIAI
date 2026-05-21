import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import PageCard from '../components/PageCard.jsx';
import { getOfflinePredictions } from '../services/offlineDB.js';

function History() {
  const { t } = useTranslation();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOfflinePredictions()
      .then(setHistory)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageCard>
      {loading ? (
        <LoadingSpinner />
      ) : history.length === 0 ? (
        <div className="empty-state">
          <Clock size={48} className="text-green-600 opacity-60" />
          <p>{t('no_history')}</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map((item) => (
            <article key={item.id} className="history-card">
              <h2 className="font-bold text-lg text-green-900">{item.disease}</h2>
              <p className="mt-2">
                <span className="text-slate-500">{t('crop_name')}:</span> {item.crop}
              </p>
              <p>
                <span className="text-slate-500">{t('confidence')}:</span>{' '}
                <strong>{item.confidence}%</strong>
              </p>
              {item.symptoms && (
                <p className="text-sm mt-1">{t('symptoms')}: {item.symptoms}</p>
              )}
              <p className="text-xs text-slate-400 mt-3">
                {new Date(item.timestamp).toLocaleString()}
                {item.isOffline ? ` · ${t('offline_mode')}` : ''}
              </p>
            </article>
          ))}
        </div>
      )}
    </PageCard>
  );
}

export default History;
