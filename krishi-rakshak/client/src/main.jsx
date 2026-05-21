import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import toast from 'react-hot-toast';
import App from './App.jsx';
import './i18n/index.js';
import './index.css';
import { syncAllData } from './services/offlineDB.js';

function Bootstrap() {
  useEffect(() => {
    if (!navigator.onLine) return;

    syncAllData({ force: false })
      .then((result) => {
        if (result && !result.skipped && result.source === 'server') {
          toast.success('Offline data ready', { duration: 2000 });
        }
      })
      .catch(() => {
        /* syncAllData handles fallback internally */
      });
  }, []);

  return <App />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Bootstrap />
  </React.StrictMode>
);
