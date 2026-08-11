import axiosClient from './axiosClient';

export const listarProductos = () => axiosClient.get('/productos').then((r) => r.data);
export const obtenerProducto = (id) => axiosClient.get(`/productos/${id}`).then((r) => r.data);
export const crearProducto = (data) => axiosClient.post('/productos', data).then((r) => r.data);
export const actualizarProducto = (id, data) => axiosClient.put(`/productos/${id}`, data).then((r) => r.data);
export const ajustarStock = (id, cantidad_yardas, motivo) =>
  axiosClient.put(`/productos/${id}/ajustar-stock`, { cantidad_yardas, motivo }).then((r) => r.data);
export const eliminarProducto = (id) => axiosClient.delete(`/productos/${id}`);
