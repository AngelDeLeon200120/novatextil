import { useEffect, useState, useMemo } from 'react';
import ProductoSelector from '../components/pos/ProductoSelector.jsx';
import CantidadModal from '../components/pos/CantidadModal.jsx';
import Carrito from '../components/pos/Carrito.jsx';
import { listarProductos } from '../api/productos.js';
import { registrarVenta, resumenVentasHoy } from '../api/ventas.js';

const METODOS_PAGO = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'tarjeta', label: 'Tarjeta' },
  { value: 'transferencia', label: 'Transferencia' },
];

export default function PosPage() {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [cliente, setCliente] = useState('');
  const [resumenHoy, setResumenHoy] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargarProductos = async () => {
    const data = await listarProductos();
    setProductos(data.filter((p) => p.activo !== 0));
  };

  const cargarResumen = async () => {
    setResumenHoy(await resumenVentasHoy());
  };

  useEffect(() => {
    cargarProductos();
    cargarResumen();
  }, []);

  const productosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return productos;
    return productos.filter(
      (p) => p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q) || p.tipo.toLowerCase().includes(q)
    );
  }, [productos, busqueda]);

  const agregarAlCarrito = (cantidad, tipoPrecio) => {
    const precioUnitario = tipoPrecio === 'mayor'
      ? Number(seleccionado.precio_venta_mayor)
      : Number(seleccionado.precio_venta_yarda);
    setCarrito((prev) => [
      ...prev,
      {
        producto_id: seleccionado.id,
        nombre: seleccionado.nombre,
        cantidad_yardas: cantidad,
        precio_venta_yarda: precioUnitario,
        tipo_precio: tipoPrecio,
        subtotal: Number((cantidad * precioUnitario).toFixed(2)),
      },
    ]);
    setSeleccionado(null);
  };

  const quitarDelCarrito = (index) => {
    setCarrito((prev) => prev.filter((_, i) => i !== index));
  };

  const confirmarVenta = async () => {
    if (carrito.length === 0) return;
    setGuardando(true);
    setError('');
    try {
      await registrarVenta({
        cliente_nombre: cliente || undefined,
        metodo_pago: metodoPago,
        items: carrito.map((item) => ({
          producto_id: item.producto_id,
          cantidad_yardas: item.cantidad_yardas,
          tipo_precio: item.tipo_precio,
        })),
      });
      setCarrito([]);
      setCliente('');
      setMensaje('Venta registrada correctamente');
      setTimeout(() => setMensaje(''), 3000);
      await Promise.all([cargarProductos(), cargarResumen()]);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo registrar la venta');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Punto de Venta</h1>
        {resumenHoy && (
          <div className="text-right text-sm text-gray-500">
            <p className="font-semibold text-brand-700">L. {Number(resumenHoy.total_dia).toFixed(2)}</p>
            <p>{resumenHoy.numero_ventas} ventas hoy</p>
          </div>
        )}
      </div>

      {mensaje && <p className="mb-3 rounded-lg bg-green-50 p-2 text-sm text-green-700">{mensaje}</p>}
      {error && <p className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <h2 className="mb-2 text-sm font-semibold text-gray-500">Telas disponibles</h2>
      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por nombre, código o tipo..."
        className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-base"
      />
      <ProductoSelector productos={productosFiltrados} onSeleccionar={setSeleccionado} />
      {productosFiltrados.length === 0 && (
        <p className="mt-2 text-center text-sm text-gray-400">No se encontraron telas</p>
      )}

      <h2 className="mb-2 mt-6 text-sm font-semibold text-gray-500">Venta actual</h2>
      <Carrito items={carrito} onQuitar={quitarDelCarrito} />

      {carrito.length > 0 && (
        <div className="mt-4 space-y-3">
          <input
            type="text"
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            placeholder="Cliente (opcional)"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base"
          />

          <div className="flex gap-2">
            {METODOS_PAGO.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMetodoPago(m.value)}
                className={`btn-touch flex-1 text-sm ${
                  metodoPago === m.value ? 'bg-brand-600 text-white' : 'border border-gray-300 text-gray-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            onClick={confirmarVenta}
            disabled={guardando}
            className="btn-touch w-full bg-brand-700 text-lg font-semibold text-white disabled:opacity-50"
          >
            {guardando ? 'Registrando...' : 'Confirmar venta'}
          </button>
        </div>
      )}

      {seleccionado && (
        <CantidadModal producto={seleccionado} onConfirmar={agregarAlCarrito} onCancelar={() => setSeleccionado(null)} />
      )}
    </div>
  );
}
