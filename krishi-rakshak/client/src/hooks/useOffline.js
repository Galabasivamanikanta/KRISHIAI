import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { syncAllData, syncQueuedPredictions } from '../services/offlineDB.js';

function useOffline() {
  const [online, setOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState(null);

  const syncNow = useCallback(async ({ force = false, quiet = false } = {}) => {
    if (!navigator.onLine) {
      return null;
    }

    setSyncing(true);
    try {
      const result = await syncAllData({ force });
      const queuedSynced = await syncQueuedPredictions();
      const finalResult = { ...result, queuedSynced };
      setLastSyncResult(finalResult);

      if (!quiet && (!result.skipped || queuedSynced > 0)) {
        toast.success('Synced!');
      }

      return finalResult;
    } catch (error) {
      if (!quiet) {
        toast.error('Offline data sync failed');
      }
      return null;
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    const markOnline = () => {
      setOnline(true);
      syncNow({ quiet: false });
    };
    const markOffline = () => setOnline(false);

    window.addEventListener('online', markOnline);
    window.addEventListener('offline', markOffline);
    syncNow({ quiet: true });

    return () => {
      window.removeEventListener('online', markOnline);
      window.removeEventListener('offline', markOffline);
    };
  }, [syncNow]);

  return { online, syncing, lastSyncResult, syncNow };
}

export default useOffline;
