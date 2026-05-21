import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getDiseaseById } from '../services/api.js';

function DiseaseDetailPage() {
  const { id } = useParams();
  const [disease, setDisease] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getDiseaseById(id)
      .then((data) => setDisease(data))
      .catch((err) => setError(err.response?.data?.error || 'Unable to load disease details.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <section className="page-shell">
      <div className="page-intro">
        <h2>Disease detail</h2>
        <p>See the disease profile and recommended pesticide options.</p>
      </div>

      {loading && <p>Loading disease details…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && disease && (
        <div className="resource-card detail-card">
          <div className="resource-icon">🦠</div>
          <h3>{disease.name?.en || disease.name}</h3>
          <p>{disease.description?.en || 'No description available.'}</p>
          <div className="resource-meta">
            <span>Type: {disease.type || 'N/A'}</span>
            <span>Severity: {disease.severity || 'N/A'}</span>
          </div>
          <div className="section-block">
            <h4>Crop</h4>
            {disease.crop ? (
              <Link to={`/crops/${disease.crop._id}`}>{disease.crop.name?.en || disease.crop.name || 'Crop'}</Link>
            ) : (
              <p>Crop data not available.</p>
            )}
          </div>
          <div className="section-block">
            <h4>Recommended pesticides</h4>
            {!disease.recommendedPesticides?.length && <p>No recommendations available.</p>}
            <ul className="detail-list">
              {disease.recommendedPesticides?.map((pesticide) => (
                <li key={pesticide._id}>{pesticide.name?.en || pesticide.name || 'Pesticide'}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

export default DiseaseDetailPage;
