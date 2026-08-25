import { useState, useEffect } from 'react';

const VACIO = {
  codigo: '',
  nombre: '',
  tipo: '',
  color: '',
  cantidad_yardas: '',
  costo_yarda: '',
  precio_venta_yarda: '',
  precio_venta_mayor: '',
  stock_minimo: '5',
};

// Formulario para crear o editar una tela. Se abre como panel modal en móvil.
export default function ProductoForm({ productoInicial, onGuardar, onCancelar }) {
  const [form, setForm] = useState(VACIO);
  const esEdicion = Boolean(productoInicial);

  useEffect(() => {
    if (productoInicial) {
      setForm({
        codigo: productoInicial.codigo,
        nombre: productoInicial.nombre,
        tipo: productoInicial.tipo,
        color: productoInicial.color || '',
        cantidad_yardas: String(productoInicial.stock_actual ?? productoInicial.cantidad_yardas ?? ''),
        costo_yarda: String(productoInicial.costo_yarda),
        precio_venta_yarda: String(productoInicial.precio_venta_yarda),
        precio_venta_mayor: productoInicial.precio_venta_mayor != null ? String(productoInicial.precio_venta_mayor) : '',
        stock_minimo: String(productoInicial.stock_minimo ?? '5'),
      });
    } else {
      setForm(VACIO);
    }
  }, [productoInicial]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onGuardar({
      ...form,
      cantidad_yardas: Number(form.cantidad_yardas) || 0,
      costo_yarda: Number(form.costo_yarda) || 0,
      precio_venta_yarda: Number(form.precio_venta_yarda) || 0,
      precio_venta_mayor: form.precio_venta_mayor === '' ? null : Number(form.precio_venta_mayor),
      stock_minimo: Number(form.stock_minimo) || 0,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="fixed inset-0 z-30 flex items-end bg-black/40 md:items-center md:justify-center">
      <div className="w-full max-h-[92vh] overflow-y-auto rounded-t-2xl bg-white p-5 md:max-w-md md:rounded-2xl">
        <h2 className="mb-4 text-lg font-bold">{esEdicion ? 'Editar tela' : 'Nueva tela'}</h2>

        <div className="grid grid-cols-2 gap-3">
          <Campo label="Código" name="codigo" value={form.codigo} onChange={handleChange} disabled={esEdicion} required />
          <Campo label="Tipo" name="tipo" value={form.tipo} onChange={handleChange} placeholder="Algodón, Lino..." required />
          <div className="col-span-2">
            <Campo label="Nombre" name="nombre" value={form.nombre} onChange={handleChange} required />
          </div>
          <Campo label="Color" name="color" value={form.color} onChange={handleChange} />
          <Campo
            label="Cantidad (yardas)"
            name="cantidad_yardas"
            value={form.cantidad_yardas}
            onChange={handleChange}
            type="number"
            step="0.01"
            min="0"
            disabled={esEdicion}
            required={!esEdicion}
          />
          <Campo
            label="Costo / yarda"
            name="costo_yarda"
            value={form.costo_yarda}
            onChange={handleChange}
            type="number"
            step="0.01"
            min="0"
            required
          />
          <Campo
            label="Precio normal / yarda"
            name="precio_venta_yarda"
            value={form.precio_venta_yarda}
            onChange={handleChange}
            type="number"
            step="0.01"
            min="0"
            required
          />
          <Campo
            label="Precio por mayor / yarda"
            name="precio_venta_mayor"
            value={form.precio_venta_mayor}
            onChange={handleChange}
            type="number"
            step="0.01"
            min="0"
            placeholder="Opcional"
          />
          <Campo
            label="Stock mínimo"
            name="stock_minimo"
            value={form.stock_minimo}
            onChange={handleChange}
            type="number"
            step="0.01"
            min="0"
          />
        </div>

        {esEdicion && (
          <p className="mt-2 text-xs text-gray-500">
            Para ajustar la cantidad en yardas, usa "Ajustar stock" en la lista de inventario.
          </p>
        )}

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onCancelar} className="btn-touch flex-1 border border-gray-300 text-gray-700">
            Cancelar
          </button>
          <button type="submit" className="btn-touch flex-1 bg-brand-600 text-white">
            Guardar
          </button>
        </div>
      </div>
    </form>
  );
}

function Campo({ label, ...props }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-gray-600">{label}</span>
      <input
        {...props}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base disabled:bg-gray-100"
      />
    </label>
  );
}
