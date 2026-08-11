import axiosClient from './axiosClient';

export const login = (email, password) =>
  axiosClient.post('/auth/login', { email, password }).then((r) => r.data);

export const obtenerPerfil = () => axiosClient.get('/auth/me').then((r) => r.data);
