import { useEffect, useState } from 'react';
import FiltrosReporte from '../components/reportes/FiltrosReporte.jsx';
import { listarProductos } from '../api/productos.js';
import { listarVentas } from '../api/ventas.js';
import { descargarReporteVentasPdf } from '../api/reportes.js';

export default function ReportesPage() {
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [filtros, setFiltros] = useState({ desde: '', hasta: '', producto_id: '' });
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    listarProductos().then(setProductos);
  }, []);

  useEffect(() => {
    listarVentas({
      desde: filtros.desde || undefined,
      hasta: filtros.hasta || undefined,
      producto_id: filtros.producto_id || undefined,
    }).then(setVentas);
  }, [filtros.desde, filtros.hasta, filtros.producto_id]);

  const totalPeriodo = ventas.reduce((acc, v) => acc + Number(v.total), 0);

  const handleDescargar = async () => {
    setDescargando(true);
    setError('');
    try {
      await descargarReporteVentasPdf({
        desde: filtros.desde || undefined,
        hasta: filtros.hasta || undefined,
        producto_id: filtros.producto_id || undefined,
      });
    } catch (err) {
      setError('No se pudo generar el reporte PDF');
    } finally {
      setDescargando(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="mb-4 text-xl font-bold">Reportes</h1>

      <FiltrosReporte filtros={filtros} onChange={setFiltros} productos={productos} />

      <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
        <p className="text-sm text-gray-500">Ventas en el período seleccionado</p>
        <p className="text-2xl font-bold text-brand-700">L. {totalPeriodo.toFixed(2)}</p>
        <p className="text-sm text-gray-500">{ventas.length} ventas</p>
      </div>

      {error && <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <button
        onClick={handleDescargar}
        disabled={descargando}
        className="btn-touch mt-4 w-full bg-brand-700 text-lg font-semibold text-white disabled:opacity-50"
      >
        {descargando ? 'Generando PDF...' : '📄 Descargar reporte PDF'}
      </button>

      <div className="mt-6">
        <h2 className="mb-2 text-sm font-semibold text-gray-500">Últimas ventas</h2>
        <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
          {ventas.slice(0, 20).map((v) => (
            <div key={v.id} className="flex items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{new Date(v.fecha_venta).toLocaleString()}</p>
                <p className="truncate text-sm text-gray-700">{v.telas}</p>
                <p className="text-xs text-gray-500">{v.cliente_nombre || 'Sin cliente'} · {v.metodo_pago}</p>
              </div>
              <span className="shrink-0 font-semibold text-gray-900">L. {Number(v.total).toFixed(2)}</span>
            </div>
          ))}
          {ventas.length === 0 && <p className="p-4 text-center text-sm text-gray-400">Sin ventas en este rango</p>}
        </div>
      </div>
    </div>
  );
}
