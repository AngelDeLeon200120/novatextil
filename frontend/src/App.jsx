import { Routes, Route } from 'react-router-dom';
import TopNav from './components/common/TopNav.jsx';
import BottomNav from './components/common/BottomNav.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import PosPage from './pages/PosPage.jsx';
import InventarioPage from './pages/InventarioPage.jsx';
import ReportesPage from './pages/ReportesPage.jsx';

export default function App() {
  const { estaAutenticado } = useAuth();

  return (
    <div className="min-h-screen">
      {estaAutenticado && <TopNav />}
      {/* pb-16 deja espacio para BottomNav en móvil */}
      <main className={estaAutenticado ? 'pb-16 md:pb-0' : ''}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><PosPage /></ProtectedRoute>} />
          <Route path="/inventario" element={<ProtectedRoute><InventarioPage /></ProtectedRoute>} />
          <Route path="/reportes" element={<ProtectedRoute><ReportesPage /></ProtectedRoute>} />
        </Routes>
      </main>
      {estaAutenticado && <BottomNav />}
    </div>
  );
}
