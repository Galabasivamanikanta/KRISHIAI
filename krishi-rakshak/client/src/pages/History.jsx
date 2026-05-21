import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { getOfflinePredictions } from '../services/offlineDB.js';

function History() {
  const { t } = useTranslation();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    getOfflinePredictions()
      .then((items) => {
        if (mounted) {
          setHistory(items);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="screen">
      <h1>{t('history')}</h1>
      {loading ? (
        <LoadingSpinner />
      ) : history.length === 0 ? (
        <div className="empty-state">
          <Clock size={46} />
          <p>{t('no_history')}</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map((item) => (
            <article key={item.id} className="history-card">
              <h2>{item.disease}</h2>
              <p>{t('crop_name')}: {item.crop}</p>
              <p>{t('confidence')}: {item.confidence}%</p>
              {item.symptoms && <p>{t('symptoms')}: {item.symptoms}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default History;
