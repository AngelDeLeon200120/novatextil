import { useEffect, useState, useMemo } from 'react';
import ProductoCard from '../components/inventario/ProductoCard.jsx';
import ProductoForm from '../components/inventario/ProductoForm.jsx';
import AjustarStockModal from '../components/inventario/AjustarStockModal.jsx';
import { listarProductos, crearProducto, actualizarProducto, ajustarStock } from '../api/productos.js';

export default function InventarioPage() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState(null); // producto | 'nuevo' | null
  const [ajustando, setAjustando] = useState(null); // producto | null
  const [error, setError] = useState('');

  const cargar = async () => {
    setCargando(true);
    try {
      const data = await listarProductos();
      setProductos(data);
    } catch (err) {
      setError('No se pudo cargar el inventario');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const productosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return productos;
    return productos.filter(
      (p) => p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q) || p.tipo.toLowerCase().includes(q)
    );
  }, [productos, busqueda]);

  const handleGuardar = async (datos) => {
    try {
      if (editando && editando !== 'nuevo') {
        await actualizarProducto(editando.id, datos);
      } else {
        await crearProducto(datos);
      }
      setEditando(null);
      await cargar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar la tela');
    }
  };

  const handleAjustar = async (cantidad, motivo) => {
    try {
      await ajustarStock(ajustando.id, cantidad, motivo);
      setAjustando(null);
      await cargar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo ajustar el stock');
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Inventario</h1>
        <button onClick={() => setEditando('nuevo')} className="btn-touch bg-brand-600 px-4 text-sm text-white">
          + Nueva tela
        </button>
      </div>

      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por nombre, código o tipo..."
        className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2 text-base"
      />

      {error && <p className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      {cargando ? (
        <p className="text-center text-gray-400">Cargando...</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {productosFiltrados.map((p) => (
            <ProductoCard key={p.id} producto={p} onEditar={setEditando} onAjustarStock={setAjustando} />
          ))}
          {productosFiltrados.length === 0 && (
            <p className="col-span-full text-center text-gray-400">No se encontraron telas</p>
          )}
        </div>
      )}

      {editando && (
        <ProductoForm
          productoInicial={editando === 'nuevo' ? null : editando}
          onGuardar={handleGuardar}
          onCancelar={() => setEditando(null)}
        />
      )}

      {ajustando && (
        <AjustarStockModal producto={ajustando} onConfirmar={handleAjustar} onCancelar={() => setAjustando(null)} />
      )}
    </div>
  );
}
