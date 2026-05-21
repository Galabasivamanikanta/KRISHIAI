import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCropById } from '../services/api.js';

function CropDetailPage() {
  const { id } = useParams();
  const [crop, setCrop] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getCropById(id)
      .then((data) => setCrop(data))
      .catch((err) => setError(err.response?.data?.error || 'Unable to load crop details.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <section className="page-shell">
      <div className="page-intro">
        <h2>Crop detail</h2>
        <p>Review crop information and common diseases.</p>
      </div>
      {loading && <p>Loading crop details…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && crop && (
        <div className="resource-card detail-card">
          <div className="resource-icon">{crop.icon || '🌾'}</div>
          <h3>{crop.name?.en || crop.scientificName}</h3>
          <p>{crop.description?.en || 'No description available.'}</p>
          <div className="resource-meta">
            <span>Scientific name: {crop.scientificName}</span>
            <span>Season: {crop.season?.join(', ') || 'N/A'}</span>
          </div>

          <div className="section-block">
            <h4>Common diseases</h4>
            {!crop.commonDiseases?.length && <p>No disease data available.</p>}
            <ul className="detail-list">
              {crop.commonDiseases?.map((disease) => (
                <li key={disease._id}>
                  <Link to={`/diseases/${disease._id}`}>{disease.name?.en || disease.name || 'Disease'}</Link>
                  <span>{disease.severity ? ` (${disease.severity})` : ''}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

export default CropDetailPage;
