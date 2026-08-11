import { useState } from 'react';

// Modal simple para sumar/restar yardas de una tela (entrada de mercancía, corrección de conteo).
export default function AjustarStockModal({ producto, onConfirmar, onCancelar }) {
  const [cantidad, setCantidad] = useState('');
  const [motivo, setMotivo] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const valor = Number(cantidad);
    if (!valor) return;
    onConfirmar(valor, motivo);
  };

  return (
    <form onSubmit={handleSubmit} className="fixed inset-0 z-30 flex items-end bg-black/40 md:items-center md:justify-center">
      <div className="w-full rounded-t-2xl bg-white p-5 md:max-w-sm md:rounded-2xl">
        <h2 className="mb-1 text-lg font-bold">Ajustar stock</h2>
        <p className="mb-4 text-sm text-gray-500">{producto.nombre} — existencia actual: {Number(producto.stock_actual).toFixed(2)} yd</p>

        <label className="mb-3 block text-sm">
          <span className="mb-1 block text-gray-600">Cantidad (usa negativo para restar)</span>
          <input
            type="number"
            step="0.01"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            placeholder="ej. 10 o -2.5"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base"
            required
          />
        </label>

        <label className="mb-4 block text-sm">
          <span className="mb-1 block text-gray-600">Motivo (opcional)</span>
          <input
            type="text"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="ej. Ingreso de nuevo rollo"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base"
          />
        </label>

        <div className="flex gap-3">
          <button type="button" onClick={onCancelar} className="btn-touch flex-1 border border-gray-300 text-gray-700">
            Cancelar
          </button>
          <button type="submit" className="btn-touch flex-1 bg-brand-600 text-white">
            Confirmar
          </button>
        </div>
      </div>
    </form>
  );
}
