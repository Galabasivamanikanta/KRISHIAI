import { Wifi, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useOffline from '../hooks/useOffline.js';

function OfflineBanner({ compact = false }) {
  const { t } = useTranslation();
  const { online, syncing } = useOffline();

  return (
    <div
      className={`status-pill ${online ? 'online' : 'offline'} ${compact ? 'compact' : ''}`}
      role="status"
      aria-live="polite"
    >
      {online ? <Wifi size={compact ? 16 : 18} /> : <WifiOff size={compact ? 16 : 18} />}
      <span>
        {syncing ? t('loading') : online ? t('online_mode') : t('offline_mode')}
      </span>
    </div>
  );
}

export default OfflineBanner;
