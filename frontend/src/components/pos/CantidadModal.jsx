import { useState } from 'react';

// Pide la cantidad exacta de yardas para la tela seleccionada, con soporte decimal
// y botones +/- de pasos comunes (0.25 / 0.5 / 1) para agilizar en pantalla táctil.
// Si la tela tiene precio por mayor configurado, permite elegir cuál usar.
export default function CantidadModal({ producto, onConfirmar, onCancelar }) {
  const [cantidad, setCantidad] = useState('1');
  const [tipoPrecio, setTipoPrecio] = useState('normal');
  const disponible = Number(producto.stock_actual);
  const valor = Number(cantidad) || 0;
  const excedeStock = valor > disponible;
  const tieneMayor = producto.precio_venta_mayor != null;

  const precioUnitario = tipoPrecio === 'mayor'
    ? Number(producto.precio_venta_mayor)
    : Number(producto.precio_venta_yarda);
  const subtotal = valor * precioUnitario;

  const sumar = (delta) => {
    setCantidad((prev) => Math.max(0, Number((Number(prev || 0) + delta).toFixed(2))).toString());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (valor <= 0 || excedeStock) return;
    onConfirmar(valor, tipoPrecio);
  };

  return (
    <form onSubmit={handleSubmit} className="fixed inset-0 z-30 flex items-end bg-black/40 md:items-center md:justify-center">
      <div className="w-full rounded-t-2xl bg-white p-5 md:max-w-sm md:rounded-2xl">
        <h2 className="text-lg font-bold">{producto.nombre}</h2>
        <p className="mb-4 text-sm text-gray-500">Disponible: {disponible.toFixed(2)} yardas</p>

        {tieneMayor && (
          <div className="mb-4 flex gap-2">
            <button
              type="button"
              onClick={() => setTipoPrecio('normal')}
              className={`btn-touch flex-1 text-sm ${
                tipoPrecio === 'normal' ? 'bg-brand-600 text-white' : 'border border-gray-300 text-gray-700'
              }`}
            >
              Normal · L. {Number(producto.precio_venta_yarda).toFixed(2)}
            </button>
            <button
              type="button"
              onClick={() => setTipoPrecio('mayor')}
              className={`btn-touch flex-1 text-sm ${
                tipoPrecio === 'mayor' ? 'bg-brand-600 text-white' : 'border border-gray-300 text-gray-700'
              }`}
            >
              Por mayor · L. {Number(producto.precio_venta_mayor).toFixed(2)}
            </button>
          </div>
        )}

        <input
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-3 text-center text-2xl font-semibold"
          autoFocus
        />

        <div className="mb-4 grid grid-cols-4 gap-2">
          {[0.25, 0.5, 1, 5].map((paso) => (
            <button
              key={paso}
              type="button"
              onClick={() => sumar(paso)}
              className="btn-touch bg-gray-100 text-sm font-medium text-gray-700"
            >
              +{paso}
            </button>
          ))}
        </div>

        <p className="mb-3 text-center text-sm text-gray-500">
          Subtotal: <span className="font-semibold text-gray-900">L. {subtotal.toFixed(2)}</span>
        </p>

        {excedeStock && (
          <p className="mb-3 text-sm text-red-600">La cantidad excede el stock disponible</p>
        )}

        <div className="flex gap-3">
          <button type="button" onClick={onCancelar} className="btn-touch flex-1 border border-gray-300 text-gray-700">
            Cancelar
          </button>
          <button type="submit" disabled={valor <= 0 || excedeStock} className="btn-touch flex-1 bg-brand-600 text-white disabled:opacity-40">
            Agregar
          </button>
        </div>
      </div>
    </form>
  );
}
