import axiosClient from './axiosClient';

export const listarVentas = (params) => axiosClient.get('/ventas', { params }).then((r) => r.data);
export const resumenVentasHoy = () => axiosClient.get('/ventas/hoy').then((r) => r.data);
export const obtenerVenta = (id) => axiosClient.get(`/ventas/${id}`).then((r) => r.data);
export const registrarVenta = (data) => axiosClient.post('/ventas', data).then((r) => r.data);
export const anularVenta = (id) => axiosClient.put(`/ventas/${id}/anular`).then((r) => r.data);
