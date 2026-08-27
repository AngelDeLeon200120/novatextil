// Filtros para el reporte de ventas: rango de fechas y tela específica (opcional).
export default function FiltrosReporte({ filtros, onChange, productos }) {
  const handle = (campo) => (e) => onChange({ ...filtros, [campo]: e.target.value });

  const atajos = [
    { label: 'Hoy', dias: 0 },
    { label: 'Últimos 7 días', dias: 7 },
    { label: 'Últimos 30 días', dias: 30 },
  ];

  const aplicarAtajo = (dias) => {
    const hasta = new Date();
    const desde = new Date();
    desde.setDate(desde.getDate() - dias);
    onChange({
      ...filtros,
      desde: desde.toISOString().slice(0, 10),
      hasta: hasta.toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex flex-wrap gap-2">
        {atajos.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => aplicarAtajo(a.dias)}
            className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700"
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-gray-600">Desde</span>
          <input type="date" value={filtros.desde} onChange={handle('desde')} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-gray-600">Hasta</span>
          <input type="date" value={filtros.hasta} onChange={handle('hasta')} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block text-gray-600">Tela (opcional)</span>
        <select value={filtros.producto_id} onChange={handle('producto_id')} className="w-full rounded-lg border border-gray-300 px-3 py-2">
          <option value="">Todas las telas</option>
          {productos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre} — {p.tipo}{p.color ? ` · ${p.color}` : ''} ({p.codigo})
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
