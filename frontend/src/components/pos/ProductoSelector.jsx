// Grilla de telas para selección táctil rápida. Resalta las que están sin stock.
export default function ProductoSelector({ productos, onSeleccionar }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {productos.map((p) => {
        const sinStock = Number(p.stock_actual) <= 0;
        return (
          <button
            key={p.id}
            type="button"
            disabled={sinStock}
            onClick={() => onSeleccionar(p)}
            className="btn-touch flex flex-col items-start gap-1 rounded-xl border border-gray-200 bg-white p-3 text-left shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="text-sm font-semibold text-gray-900">{p.nombre}</span>
            <span className="text-xs text-gray-500">{p.tipo}{p.color ? ` · ${p.color}` : ''}</span>
            <span className="text-xs font-medium text-brand-600">
              {Number(p.stock_actual).toFixed(2)} yd disp. · L. {Number(p.precio_venta_yarda).toFixed(2)}/yd
            </span>
          </button>
        );
      })}
    </div>
  );
}
