import axios from 'axios';

export const TOKEN_KEY = 'telas_pos_token';

// En desarrollo, vite.config.js redirige /api al backend (localhost:4000).
// En producción, configurar VITE_API_URL para apuntar al dominio real de la API.
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Adjunta el token de sesión a cada petición (si existe).
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el token expiró o es inválido, limpia la sesión y avisa a la app
// (AuthContext escucha este evento para mandar de vuelta al login).
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
