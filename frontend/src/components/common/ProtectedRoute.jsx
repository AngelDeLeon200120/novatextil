import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

// Envuelve las páginas que requieren sesión iniciada; si no hay sesión,
// redirige a /login recordando a dónde se quería ir.
export default function ProtectedRoute({ children }) {
  const { estaAutenticado, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return null;

  if (!estaAutenticado) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
