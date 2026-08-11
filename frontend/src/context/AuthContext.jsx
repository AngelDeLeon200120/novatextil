import { createContext, useContext, useEffect, useState } from 'react';
import { login as loginRequest } from '../api/auth.js';
import { TOKEN_KEY } from '../api/axiosClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Restaura la sesión guardada (si el usuario no cerró sesión antes).
    const usuarioGuardado = localStorage.getItem('telas_pos_usuario');
    if (token && usuarioGuardado) {
      setUsuario(JSON.parse(usuarioGuardado));
    }
    setCargando(false);
  }, [token]);

  useEffect(() => {
    const handleLogout = () => {
      setToken(null);
      setUsuario(null);
      localStorage.removeItem('telas_pos_usuario');
    };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = async (email, password) => {
    const data = await loginRequest(email, password);
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem('telas_pos_usuario', JSON.stringify(data.usuario));
    setToken(data.token);
    setUsuario(data.usuario);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('telas_pos_usuario');
    setToken(null);
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, token, cargando, login, logout, estaAutenticado: Boolean(token) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
