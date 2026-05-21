import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import CropLibrary from './pages/CropLibrary.jsx';
import Diagnose from './pages/Diagnose.jsx';
import HistoryPage from './pages/History.jsx';
import Home from './pages/Home.jsx';
import Result from './pages/Result.jsx';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          className: 'toast-custom',
          duration: 3000,
          style: {
            fontSize: '1rem',
            borderRadius: '12px',
            padding: '12px 16px',
          },
        }}
      />
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Home />} />
          <Route path="/diagnose" element={<Diagnose />} />
          <Route path="/result" element={<Result />} />
          <Route path="/library" element={<CropLibrary />} />
          <Route path="/history" element={<HistoryPage />} />
        </Route>
        <Route path="/predictions" element={<Navigate to="/diagnose" replace />} />
        <Route path="/dashboard" element={<Navigate to="/history" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
