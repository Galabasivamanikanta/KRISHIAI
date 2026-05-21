import { Wifi, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useOffline from '../hooks/useOffline.js';

function OfflineBanner() {
  const { t } = useTranslation();
  const { online, syncing } = useOffline();

  return (
    <div className={`status-badge ${online ? 'online' : 'offline'}`} role="status">
      {online ? <Wifi size={24} /> : <WifiOff size={24} />}
      <span>{syncing ? `${t('loading')}...` : online ? t('online_mode') : t('offline_mode')}</span>
    </div>
  );
}

export default OfflineBanner;
