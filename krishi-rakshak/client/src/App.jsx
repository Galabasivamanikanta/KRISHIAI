import { BookOpen, Camera, History, Home as HomeIcon } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import OfflineBanner from './components/OfflineBanner.jsx';
import CropLibrary from './pages/CropLibrary.jsx';
import Diagnose from './pages/Diagnose.jsx';
import HistoryPage from './pages/History.jsx';
import Home from './pages/Home.jsx';
import Result from './pages/Result.jsx';

function BottomNav() {
  const { t } = useTranslation();
  const links = [
    { to: '/', label: t('home'), icon: HomeIcon },
    { to: '/diagnose', label: t('camera'), icon: Camera },
    { to: '/library', label: t('library'), icon: BookOpen },
    { to: '/history', label: t('history'), icon: History }
  ];

  return (
    <nav className="modern-nav" aria-label="Main navigation">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          {({ isActive }) => (
            <>
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/diagnose" element={<Diagnose />} />
      <Route path="/result" element={<Result />} />
      <Route path="/library" element={<CropLibrary />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/predictions" element={<Navigate to="/diagnose" replace />} />
      <Route path="/dashboard" element={<Navigate to="/history" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Toaster position="top-center" />
        <OfflineBanner />
        <main>
          <AppRoutes />
        </main>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}

export default App;
