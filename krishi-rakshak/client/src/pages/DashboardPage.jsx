import { useEffect, useState } from 'react';
import { getCrops, getDiseases, getPesticides, getMyPredictions } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';

function DashboardPage() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ crops: 0, diseases: 0, pesticides: 0, predictions: 0 });
  const [latestPredictions, setLatestPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadSummary() {
      try {
        const [crops, diseases, pesticides, predictions] = await Promise.all([
          getCrops(),
          getDiseases(),
          getPesticides(),
          getMyPredictions()
        ]);
        setCounts({
          crops: crops.length,
          diseases: diseases.length,
          pesticides: pesticides.length,
          predictions: predictions.length
        });
        setLatestPredictions(predictions.slice(0, 4));
      } catch (err) {
        setError('Unable to load dashboard information.');
      } finally {
        setLoading(false);
      }
    }

    loadSummary();
  }, []);

  return (
    <section className="page-shell">
      <div className="page-intro">
        <h2>Dashboard</h2>
        <p>Welcome back, {user?.name || 'farmer'}. Here is your quick summary.</p>
      </div>

      {loading && <p>Loading dashboard…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <>
          <div className="stats-grid">
            <article className="stat-card">
              <h4>{counts.crops}</h4>
              <p>Crops available</p>
            </article>
            <article className="stat-card">
              <h4>{counts.diseases}</h4>
              <p>Diseases tracked</p>
            </article>
            <article className="stat-card">
              <h4>{counts.pesticides}</h4>
              <p>Pesticides listed</p>
            </article>
            <article className="stat-card">
              <h4>{counts.predictions}</h4>
              <p>My saved predictions</p>
            </article>
          </div>

          <div className="section-block">
            <h3>Recent predictions</h3>
            {latestPredictions.length === 0 ? (
              <p>No predictions saved yet. Use the prediction form to get started.</p>
            ) : (
              <div className="resource-grid">
                {latestPredictions.map((prediction) => (
                  <article key={prediction._id} className="resource-card">
                    <h4>{prediction.cropType?.name?.en || 'Unknown crop'}</h4>
                    <p>{prediction.symptoms || 'No symptoms recorded.'}</p>
                    <div className="resource-meta">
                      <span>Disease: {prediction.predictedDisease?.name?.en || 'Unknown'}</span>
                      <span>Confidence: {(prediction.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default DashboardPage;
