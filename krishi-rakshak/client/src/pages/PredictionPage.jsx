import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPrediction, getCrops, getDiseases, getMyPredictions } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';

function PredictionPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [crops, setCrops] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    cropType: '',
    predictedDisease: '',
    symptoms: '',
    confidence: 0.7,
    imageUrl: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canContinue = Boolean(form.cropType && form.predictedDisease);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }

    async function loadData() {
      try {
        const [cropData, diseaseData, predictionData] = await Promise.all([
          getCrops(),
          getDiseases(),
          getMyPredictions()
        ]);
        setCrops(cropData);
        setDiseases(diseaseData);
        setPredictions(predictionData);
        setForm((prev) => ({
          ...prev,
          cropType: cropData[0]?._id || '',
          predictedDisease: diseaseData[0]?._id || ''
        }));
      } catch (err) {
        setError('Unable to load prediction data. Please verify your connection.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [isAuthenticated, navigate]);

  const selectedCrop = useMemo(
    () => crops.find((crop) => crop._id === form.cropType),
    [crops, form.cropType]
  );

  const selectedDisease = useMemo(
    () => diseases.find((disease) => disease._id === form.predictedDisease),
    [diseases, form.predictedDisease]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSuccess('');
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = () => {
    if (!canContinue) {
      return;
    }

    setError('');
    setSuccess('');
    setStep(2);
  };

  const handleBack = () => {
    setError('');
    setStep(1);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (step !== 2) {
      return;
    }

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await createPrediction({
        cropType: form.cropType,
        predictedDisease: form.predictedDisease,
        symptoms: form.symptoms,
        confidence: Number(form.confidence),
        imageUrl: form.imageUrl,
        language: user?.preferredLanguage || 'en',
        aiResponse: `Predicted ${selectedDisease?.name?.en || selectedDisease?.name || 'disease'} for ${selectedCrop?.name?.en || selectedCrop?.scientificName}.`,
        isOffline: true
      });

      setSuccess('Prediction saved successfully.');
      setPredictions((prev) => [response, ...prev]);
      setStep(1);
      setForm((prev) => ({
        ...prev,
        symptoms: '',
        confidence: 0.7,
        imageUrl: ''
      }));
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to save prediction.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-shell">
      <div className="page-intro">
        <h2>AI Prediction</h2>
        <p>Submit a crop condition and save the prediction to your account.</p>
      </div>

      {loading && <p>Loading prediction data...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && (
        <div className="prediction-layout">
          <form className="prediction-form" onSubmit={handleSubmit}>
            <div className="wizard-steps" aria-label="Prediction steps">
              <span className={step === 1 ? 'active' : ''}>1. Crop</span>
              <span className={step === 2 ? 'active' : ''}>2. Details</span>
            </div>

            {step === 1 && (
              <>
                <label>
                  Crop
                  <select name="cropType" value={form.cropType} onChange={handleChange} required>
                    {crops.map((crop) => (
                      <option key={crop._id} value={crop._id}>
                        {crop.name?.en || crop.scientificName}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Predicted disease
                  <select name="predictedDisease" value={form.predictedDisease} onChange={handleChange} required>
                    {diseases.map((disease) => (
                      <option key={disease._id} value={disease._id}>
                        {disease.name?.en || disease.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="form-actions">
                  <button type="button" onClick={handleNext} disabled={!canContinue}>
                    Next
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="prediction-summary">
                  <p>
                    <strong>Crop:</strong> {selectedCrop?.name?.en || selectedCrop?.scientificName || 'Selected crop'}
                  </p>
                  <p>
                    <strong>Disease:</strong> {selectedDisease?.name?.en || selectedDisease?.name || 'Selected disease'}
                  </p>
                </div>

                <label>
                  Symptoms
                  <textarea
                    name="symptoms"
                    value={form.symptoms}
                    onChange={handleChange}
                    placeholder="Describe the crop symptoms"
                    required
                  />
                </label>

                <label>
                  Confidence
                  <input
                    name="confidence"
                    type="number"
                    min="0"
                    max="1"
                    step="0.01"
                    value={form.confidence}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Image URL (optional)
                  <input
                    name="imageUrl"
                    type="url"
                    value={form.imageUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </label>

                <div className="form-actions">
                  <button type="button" className="secondary-button" onClick={handleBack} disabled={saving}>
                    Back
                  </button>
                  <button type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Save prediction'}
                  </button>
                </div>
              </>
            )}

            {success && <p className="success">{success}</p>}
          </form>

          <div className="prediction-list">
            <h3>My predictions</h3>
            {predictions.length === 0 ? (
              <p>No saved predictions yet.</p>
            ) : (
              <div className="resource-grid">
                {predictions.map((prediction) => (
                  <article key={prediction._id} className="resource-card">
                    <h4>{prediction.cropType?.name?.en || 'Crop'}</h4>
                    <p>{prediction.symptoms || 'No symptoms provided.'}</p>
                    <div className="resource-meta">
                      <span>Disease: {prediction.predictedDisease?.name?.en || prediction.predictedDisease?.name}</span>
                      <span>Confidence: {(prediction.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default PredictionPage;
