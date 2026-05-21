import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCrops, getDiseases, getPesticides } from '../services/api.js';

function HomePage() {
  const [crops, setCrops] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [pesticides, setPesticides] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [cropData, diseaseData, pesticideData] = await Promise.all([
          getCrops(),
          getDiseases(),
          getPesticides()
        ]);
        setCrops(cropData);
        setDiseases(diseaseData);
        setPesticides(pesticideData);
      } catch (err) {
        setError('Failed to load data. Make sure the backend is running and the API port is correct.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredCrops = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return crops;
    return crops.filter((crop) => {
      const name = crop.name?.en || crop.scientificName || '';
      return [name, crop.scientificName, crop.season?.join(' ')].join(' ').toLowerCase().includes(query);
    });
  }, [crops, search]);

  const filteredDiseases = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return diseases;
    return diseases.filter((disease) => {
      const name = disease.name?.en || disease.name || '';
      const cropName = disease.crop?.name?.en || disease.crop?.name || '';
      return [name, disease.type, disease.severity, cropName].join(' ').toLowerCase().includes(query);
    });
  }, [diseases, search]);

  const filteredPesticides = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return pesticides;
    return pesticides.filter((pesticide) => {
      const name = pesticide.name?.en || pesticide.name || '';
      return [name, pesticide.type, pesticide.modeOfAction].join(' ').toLowerCase().includes(query);
    });
  }, [pesticides, search]);

  const renderCards = (items, renderItem) => (
    <div className="resource-grid">
      {items.map((item) => (
        <article key={item._id} className="resource-card">
          {renderItem(item)}
        </article>
      ))}
    </div>
  );

  return (
    <section className="page-shell">
      <div className="page-intro">
        <h2>Available Crops</h2>
        <p>Browse the crops, diseases, and pesticide recommendations available in Krishi Rakshak.</p>
      </div>

      <div className="search-row">
        <label className="search-label">
          Search all resources
          <input
            type="search"
            className="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search crops, diseases, and pesticides"
          />
        </label>
      </div>

      {loading && <p>Loading data…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <>
          <div className="section-block">
            <div className="section-header">
              <h3>Crops</h3>
              <Link to="/predictions" className="detail-link">
                Use prediction form
              </Link>
            </div>
            {renderCards(filteredCrops, (crop) => (
              <>
                <div className="resource-icon">{crop.icon || '🌾'}</div>
                <h4>{crop.name?.en || crop.scientificName}</h4>
                <p>{crop.description?.en || 'No description available.'}</p>
                <div className="resource-meta">
                  <span>{crop.scientificName}</span>
                  <span>{crop.season?.join(', ') || 'Season not specified'}</span>
                </div>
                <Link to={`/crops/${crop._id}`} className="detail-link">
                  View crop details
                </Link>
              </>
            ))}
          </div>

          <div className="section-block">
            <h3>Diseases</h3>
            {renderCards(filteredDiseases, (disease) => (
              <>
                <div className="resource-icon">🦠</div>
                <h4>{disease.name?.en || disease.name || 'Unknown disease'}</h4>
                <p>{disease.description?.en || 'No description available.'}</p>
                <div className="resource-meta">
                  <span>Crop: {disease.crop?.name?.en || disease.crop?.name || 'Unknown'}</span>
                  <span>Severity: {disease.severity || 'N/A'}</span>
                </div>
                <Link to={`/diseases/${disease._id}`} className="detail-link">
                  View disease details
                </Link>
              </>
            ))}
          </div>

          <div className="section-block">
            <h3>Pesticides</h3>
            {renderCards(filteredPesticides, (pesticide) => (
              <>
                <div className="resource-icon">🧴</div>
                <h4>{pesticide.name?.en || pesticide.name || 'Unknown pesticide'}</h4>
                <p>{pesticide.description?.en || 'No description available.'}</p>
                <div className="resource-meta">
                  <span>Type: {pesticide.type || 'N/A'}</span>
                  <span>Mode: {pesticide.modeOfAction || 'N/A'}</span>
                </div>
              </>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default HomePage;
