import { useEffect, useState } from 'react';
import FiltrosReporte from '../components/reportes/FiltrosReporte.jsx';
import { listarProductos } from '../api/productos.js';
import { listarVentas, anularVenta } from '../api/ventas.js';
import { descargarReporteVentasPdf } from '../api/reportes.js';

// Decodifica "nombre::tipo::color||nombre2::tipo2::color2" (ver ventas.controller.js)
// en una lista de { nombre, tipo, color } para mostrar tipo/color bajo cada tela.
function parseTelasDetalle(telasDetalle) {
  if (!telasDetalle) return [];
  return telasDetalle.split('||').filter(Boolean).map((entrada) => {
    const [nombre, tipo, color] = entrada.split('::');
    return { nombre, tipo, color };
  });
}

export default function ReportesPage() {
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [filtros, setFiltros] = useState({ desde: '', hasta: '', producto_id: '' });
  const [descargando, setDescargando] = useState(false);
  const [anulando, setAnulando] = useState(null); // id de la venta que se está anulando
  const [error, setError] = useState('');

  const cargarVentas = () =>
    listarVentas({
      desde: filtros.desde || undefined,
      hasta: filtros.hasta || undefined,
      producto_id: filtros.producto_id || undefined,
    }).then(setVentas);

  useEffect(() => {
    listarProductos().then(setProductos);
  }, []);

  useEffect(() => {
    cargarVentas();
  }, [filtros.desde, filtros.hasta, filtros.producto_id]);

  // Anular repone el inventario de esa venta y la saca de los reportes.
  // Es la forma segura de "corregir" una venta mal registrada (precio o
  // cantidad equivocados): se anula la incorrecta y se vuelve a registrar
  // bien desde el POS, sin dejar el inventario ni los totales inconsistentes.
  const handleAnular = async (venta) => {
    const confirmado = window.confirm(
      `¿Anular esta venta de L. ${Number(venta.total).toFixed(2)} (${new Date(venta.fecha_venta).toLocaleString()})?\n\nEsto repone el inventario vendido y la venta ya no contará en los reportes.`
    );
    if (!confirmado) return;

    setAnulando(venta.id);
    setError('');
    try {
      await anularVenta(venta.id);
      await cargarVentas();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo anular la venta');
    } finally {
      setAnulando(null);
    }
  };

  const totalPeriodo = ventas.reduce((acc, v) => acc + Number(v.total), 0);
  // "costo" viene del backend usando el costo_yarda actual de cada tela
  // (no se guarda el costo histórico al momento de cada venta).
  const costoPeriodo = ventas.reduce((acc, v) => acc + Number(v.costo || 0), 0);
  const gananciaPeriodo = totalPeriodo - costoPeriodo;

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

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Ventas del período</p>
          <p className="text-2xl font-bold text-brand-700">L. {totalPeriodo.toFixed(2)}</p>
          <p className="text-sm text-gray-500">{ventas.length} ventas</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Ganancia estimada</p>
          <p className={`text-2xl font-bold ${gananciaPeriodo >= 0 ? 'text-green-700' : 'text-red-600'}`}>
            L. {gananciaPeriodo.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500">Costo: L. {costoPeriodo.toFixed(2)}</p>
        </div>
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
                {parseTelasDetalle(v.telas_detalle).map((t, i) => (
                  <div key={i}>
                    <p className="truncate text-sm text-gray-700">{t.nombre}</p>
                    <p className="truncate text-xs text-gray-400">{t.tipo}{t.color ? ` · ${t.color}` : ''}</p>
                  </div>
                ))}
                <p className="mt-0.5 text-xs text-gray-500">{v.cliente_nombre || 'Sin cliente'} · {v.metodo_pago}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="font-semibold text-gray-900">L. {Number(v.total).toFixed(2)}</span>
                <button
                  onClick={() => handleAnular(v)}
                  disabled={anulando === v.id}
                  className="text-xs font-medium text-red-500 hover:text-red-700 disabled:opacity-50"
                >
                  {anulando === v.id ? 'Anulando...' : 'Anular'}
                </button>
              </div>
            </div>
          ))}
          {ventas.length === 0 && <p className="p-4 text-center text-sm text-gray-400">Sin ventas en este rango</p>}
        </div>
      </div>
    </div>
  );
}
