import axiosClient from './axiosClient';

// Descarga el PDF como blob y dispara la descarga en el navegador
// (funciona igual en escritorio y móvil).
export async function descargarReporteVentasPdf(filtros = {}) {
  const response = await axiosClient.get('/reportes/ventas/pdf', {
    params: filtros,
    responseType: 'blob',
  });

  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `reporte-ventas-${new Date().toISOString().slice(0, 10)}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
