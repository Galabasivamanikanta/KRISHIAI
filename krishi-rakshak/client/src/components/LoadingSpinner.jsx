import { LoaderCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

function LoadingSpinner({ label }) {
  const { t } = useTranslation();

  return (
    <div className="loading-box" role="status">
      <LoaderCircle className="spin" size={34} />
      <span>{label || t('loading')}</span>
    </div>
  );
}

export default LoadingSpinner;
