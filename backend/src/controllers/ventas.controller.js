const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// GET /api/ventas?desde=YYYY-MM-DD&hasta=YYYY-MM-DD&producto_id=123
// Histórico de ventas con filtro opcional por rango de fechas y/o tela.
// Incluye "telas": los nombres de las telas vendidas en cada venta, y
// "telas_detalle": lo mismo pero con tipo y color, codificado como
// "nombre::tipo::color" por tela separadas por "||" (para mostrar el
// detalle en la lista sin tener que abrir cada venta ni depender de JSON).
// También incluye "costo": el costo de las yardas vendidas en esa venta,
// usando el costo_yarda ACTUAL de cada tela (no se guarda el costo
// histórico al momento de la venta), útil para estimar la ganancia.
async function listar(req, res, next) {
  try {
    const { desde, hasta, producto_id } = req.query;
    const condiciones = ["v.estado = 'completada'"];
    const params = [];

    if (desde) {
      condiciones.push('v.fecha_venta >= ?');
      params.push(`${desde} 00:00:00`);
    }
    if (hasta) {
      condiciones.push('v.fecha_venta <= ?');
      params.push(`${hasta} 23:59:59`);
    }
    if (producto_id) {
      condiciones.push('v.id IN (SELECT venta_id FROM detalle_ventas WHERE producto_id = ?)');
      params.push(producto_id);
    }

    const [rows] = await pool.query(
      `SELECT v.id, v.fecha_venta, v.cliente_nombre, v.metodo_pago, v.total,
              SUM(dv.cantidad_yardas * p.costo_yarda) AS costo,
              GROUP_CONCAT(DISTINCT p.nombre ORDER BY p.nombre SEPARATOR ', ') AS telas,
              GROUP_CONCAT(DISTINCT CONCAT(p.nombre, '::', p.tipo, '::', COALESCE(p.color, ''))
                           ORDER BY p.nombre SEPARATOR '||') AS telas_detalle
       FROM ventas v
       JOIN detalle_ventas dv ON dv.venta_id = v.id
       JOIN productos_telas p ON p.id = dv.producto_id
       WHERE ${condiciones.join(' AND ')}
       GROUP BY v.id
       ORDER BY v.fecha_venta DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// GET /api/ventas/hoy
// Resumen rápido para el dashboard del POS: total del día y número de ventas.
async function resumenHoy(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS numero_ventas, COALESCE(SUM(total), 0) AS total_dia
       FROM ventas
       WHERE estado = 'completada' AND DATE(fecha_venta) = CURDATE()`
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// GET /api/ventas/:id
async function obtener(req, res, next) {
  try {
    const [ventaRows] = await pool.query('SELECT * FROM ventas WHERE id = ?', [req.params.id]);
    if (ventaRows.length === 0) throw new HttpError(404, 'Venta no encontrada');

    const [detalle] = await pool.query(
      `SELECT dv.*, p.nombre AS producto_nombre, p.codigo AS producto_codigo
       FROM detalle_ventas dv
       JOIN productos_telas p ON p.id = dv.producto_id
       WHERE dv.venta_id = ?`,
      [req.params.id]
    );

    res.json({ ...ventaRows[0], detalle });
  } catch (err) {
    next(err);
  }
}

// POST /api/ventas
// Body esperado:
// {
//   cliente_nombre?: string,
//   metodo_pago?: 'efectivo' | 'tarjeta' | 'transferencia',
//   items: [{ producto_id: number, cantidad_yardas: number, tipo_precio?: 'normal' | 'mayor' }]
// }
//
// Usa una transacción SQL para garantizar que el descuento de inventario
// y el registro de la venta ocurran de forma atómica: si una tela no tiene
// stock suficiente, se revierte TODA la venta (ninguna línea queda a medias).
async function crear(req, res, next) {
  const { cliente_nombre, metodo_pago = 'efectivo', items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return next(new HttpError(400, 'La venta debe incluir al menos un producto (items)'));
  }
  for (const item of items) {
    if (!item.producto_id || !item.cantidad_yardas || item.cantidad_yardas <= 0) {
      return next(new HttpError(400, 'Cada item requiere producto_id y cantidad_yardas > 0'));
    }
    if (item.tipo_precio && !['normal', 'mayor'].includes(item.tipo_precio)) {
      return next(new HttpError(400, 'tipo_precio debe ser "normal" o "mayor"'));
    }
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    let total = 0;
    const lineasDetalle = [];

    for (const item of items) {
      // Bloquea la fila del producto hasta el commit para evitar condiciones de carrera
      // si dos ventas del mismo producto se procesan al mismo tiempo.
      const [productoRows] = await connection.query(
        'SELECT id, nombre, cantidad_yardas, precio_venta_yarda, precio_venta_mayor FROM productos_telas WHERE id = ? AND activo = 1 FOR UPDATE',
        [item.producto_id]
      );

      if (productoRows.length === 0) {
        throw new HttpError(400, `Producto ${item.producto_id} no existe o no está activo`);
      }

      const producto = productoRows[0];
      if (Number(producto.cantidad_yardas) < Number(item.cantidad_yardas)) {
        throw new HttpError(
          400,
          `Stock insuficiente de "${producto.nombre}": disponible ${producto.cantidad_yardas} yardas, solicitado ${item.cantidad_yardas}`
        );
      }

      const tipoPrecio = item.tipo_precio === 'mayor' ? 'mayor' : 'normal';
      if (tipoPrecio === 'mayor' && producto.precio_venta_mayor == null) {
        throw new HttpError(400, `"${producto.nombre}" no tiene precio por mayor configurado`);
      }

      const precioUnitario = tipoPrecio === 'mayor'
        ? Number(producto.precio_venta_mayor)
        : Number(producto.precio_venta_yarda);
      const subtotal = Number((precioUnitario * Number(item.cantidad_yardas)).toFixed(2));
      total += subtotal;

      lineasDetalle.push({
        producto_id: producto.id,
        cantidad_yardas: item.cantidad_yardas,
        precio_unitario: precioUnitario,
        tipo_precio: tipoPrecio,
        subtotal,
      });

      await connection.query(
        'UPDATE productos_telas SET cantidad_yardas = cantidad_yardas - ? WHERE id = ?',
        [item.cantidad_yardas, producto.id]
      );
    }

    total = Number(total.toFixed(2));

    const [ventaResult] = await connection.query(
      'INSERT INTO ventas (cliente_nombre, metodo_pago, total) VALUES (?, ?, ?)',
      [cliente_nombre || null, metodo_pago, total]
    );
    const ventaId = ventaResult.insertId;

    for (const linea of lineasDetalle) {
      await connection.query(
        `INSERT INTO detalle_ventas (venta_id, producto_id, cantidad_yardas, precio_unitario, tipo_precio, subtotal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [ventaId, linea.producto_id, linea.cantidad_yardas, linea.precio_unitario, linea.tipo_precio, linea.subtotal]
      );
    }

    await connection.commit();

    res.status(201).json({ id: ventaId, total, metodo_pago, cliente_nombre: cliente_nombre || null, detalle: lineasDetalle });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

// PUT /api/ventas/:id/anular
// Anula una venta y repone el inventario descontado (también transaccional).
async function anular(req, res, next) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [ventaRows] = await connection.query(
      'SELECT * FROM ventas WHERE id = ? FOR UPDATE',
      [req.params.id]
    );
    if (ventaRows.length === 0) throw new HttpError(404, 'Venta no encontrada');
    if (ventaRows[0].estado === 'anulada') throw new HttpError(400, 'La venta ya estaba anulada');

    const [detalle] = await connection.query(
      'SELECT producto_id, cantidad_yardas FROM detalle_ventas WHERE venta_id = ?',
      [req.params.id]
    );

    for (const linea of detalle) {
      await connection.query(
        'UPDATE productos_telas SET cantidad_yardas = cantidad_yardas + ? WHERE id = ?',
        [linea.cantidad_yardas, linea.producto_id]
      );
    }

    await connection.query("UPDATE ventas SET estado = 'anulada' WHERE id = ?", [req.params.id]);

    await connection.commit();
    res.json({ mensaje: 'Venta anulada y stock repuesto' });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

module.exports = { listar, obtener, crear, anular, resumenHoy };
