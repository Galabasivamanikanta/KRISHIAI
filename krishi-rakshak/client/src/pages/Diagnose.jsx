import { ScanLine, Sparkles } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import CameraCapture from '../components/CameraCapture.jsx';
import PageCard from '../components/PageCard.jsx';
import useCamera from '../hooks/useCamera.js';
import useOffline from '../hooks/useOffline.js';
import { predictFromImage } from '../services/api.js';

function Diagnose() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { online } = useOffline();
  const { webcamRef, imageFile, imagePreview, compressing, processFile, captureFromWebcam } = useCamera();
  const [loading, setLoading] = useState(false);

  const analyze = async (event) => {
    event.preventDefault();
    if (!imageFile) {
      toast.error(t('photo_required'));
      return;
    }

    setLoading(true);
    try {
      if (online) {
        const data = await predictFromImage({
          imageFile,
          language: i18n.language,
        });
        navigate('/result', { state: { ...data, imagePreview } });
        return;
      }

      toast.error(t('no_internet_msg'));
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.error || t('error_msg');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="diagnose-page" onSubmit={analyze}>
      <div className="hero-banner mb-4">
        <div className="flex items-center gap-2 mb-2 opacity-90">
          <Sparkles size={20} />
          <span className="text-sm font-bold">{t('auto_detect')}</span>
        </div>
        <p className="subtitle !text-white/90 !mb-0">{t('photo_only_hint')}</p>
      </div>

      <PageCard>
        <CameraCapture
          webcamRef={webcamRef}
          imagePreview={imagePreview}
          loading={loading || compressing}
          onCapture={captureFromWebcam}
          onGallerySelect={(e) => processFile(e.target.files?.[0])}
        />

        <button
          type="submit"
          className="btn-primary w-full mt-6"
          disabled={loading || compressing || !imageFile}
        >
          {loading ? (
            <ScanLine size={28} className="animate-pulse" />
          ) : (
            <ScanLine size={28} />
          )}
          <span>{loading ? t('loading') : t('analyze')}</span>
        </button>

        {!online && (
          <p className="text-center text-amber-700 font-semibold mt-4">{t('no_internet_msg')}</p>
        )}
      </PageCard>
    </form>
  );
}

export default Diagnose;
