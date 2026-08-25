// Lista de líneas agregadas a la venta actual, con subtotal y total acumulado.
export default function Carrito({ items, onQuitar }) {
  const total = items.reduce((acc, item) => acc + item.subtotal, 0);

  if (items.length === 0) {
    return <p className="rounded-xl border border-dashed border-gray-300 p-4 text-center text-sm text-gray-400">Selecciona una tela para agregarla a la venta</p>;
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white">
      {items.map((item, i) => (
        <div key={i} className="flex items-center justify-between border-b border-gray-100 p-3 last:border-b-0">
          <div>
            <p className="text-sm font-medium text-gray-900">
              {item.nombre}
              {item.tipo_precio === 'mayor' && (
                <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-600">
                  por mayor
                </span>
              )}
            </p>
            <p className="text-xs text-gray-500">
              {item.cantidad_yardas.toFixed(2)} yd × L. {item.precio_venta_yarda.toFixed(2)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold">L. {item.subtotal.toFixed(2)}</span>
            <button onClick={() => onQuitar(i)} className="text-lg text-red-500" aria-label="Quitar">
              ✕
            </button>
          </div>
        </div>
      ))}
      <div className="flex items-center justify-between p-3">
        <span className="font-semibold text-gray-700">Total</span>
        <span className="text-lg font-bold text-brand-700">L. {total.toFixed(2)}</span>
      </div>
    </div>
  );
}
