// Tarjeta de tela para la vista de inventario. Muestra stock, vendido y alerta de stock bajo.
export default function ProductoCard({ producto, onEditar, onAjustarStock }) {
  const bajo = Boolean(producto.stock_bajo);
  const costo = Number(producto.costo_yarda);
  const ganancia = Number(producto.precio_venta_yarda) - costo;
  const margen = costo > 0 ? (ganancia / costo) * 100 : null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-mono text-gray-400">{producto.codigo}</p>
          <h3 className="font-semibold text-gray-900">{producto.nombre}</h3>
          <p className="text-sm text-gray-500">
            {producto.tipo}
            {producto.color ? ` · ${producto.color}` : ''}
          </p>
        </div>
        {bajo && (
          <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
            Stock bajo
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
        <Metrica label="Existencia" valor={`${Number(producto.stock_actual).toFixed(2)} yd`} destacado={bajo} />
        <Metrica label="Vendido" valor={`${Number(producto.total_vendido_yardas).toFixed(2)} yd`} />
        <Metrica label="Precio/yd" valor={`L. ${Number(producto.precio_venta_yarda).toFixed(2)}`} />
      </div>

      {producto.precio_venta_mayor != null && (
        <p className="mt-2 text-center text-xs text-gray-500">
          Por mayor: <span className="font-medium text-gray-700">L. {Number(producto.precio_venta_mayor).toFixed(2)}/yd</span>
        </p>
      )}

      <p className="mt-2 text-center text-xs text-gray-500">
        Ganancia: <span className={`font-medium ${ganancia >= 0 ? 'text-green-700' : 'text-red-600'}`}>
          L. {ganancia.toFixed(2)}/yd{margen != null ? ` (${margen.toFixed(0)}%)` : ''}
        </span>
      </p>

      <div className="mt-3 flex gap-2">
        <button onClick={() => onAjustarStock(producto)} className="btn-touch flex-1 border border-gray-300 text-sm text-gray-700">
          Ajustar stock
        </button>
        <button onClick={() => onEditar(producto)} className="btn-touch flex-1 bg-gray-100 text-sm text-gray-700">
          Editar
        </button>
      </div>
    </div>
  );
}

function Metrica({ label, valor, destacado }) {
  return (
    <div className={`rounded-lg p-2 ${destacado ? 'bg-red-50' : 'bg-gray-50'}`}>
      <p className={`font-semibold ${destacado ? 'text-red-700' : 'text-gray-900'}`}>{valor}</p>
      <p className="text-[11px] text-gray-500">{label}</p>
    </div>
  );
}
