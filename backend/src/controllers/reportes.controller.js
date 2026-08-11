const pool = require('../config/db');
const { generarReporteVentas } = require('../services/pdf.service');

// GET /api/reportes/ventas/pdf?desde=YYYY-MM-DD&hasta=YYYY-MM-DD&producto_id=123
// Genera y descarga un PDF con el detalle de ventas (filtrable por fecha y/o tela)
// más el estado actual de inventario.
async function reporteVentasPdf(req, res, next) {
  try {
    const { desde, hasta, producto_id } = req.query;

    const condicionesVenta = ["v.estado = 'completada'"];
    const paramsVenta = [];
    if (desde) {
      condicionesVenta.push('v.fecha_venta >= ?');
      paramsVenta.push(`${desde} 00:00:00`);
    }
    if (hasta) {
      condicionesVenta.push('v.fecha_venta <= ?');
      paramsVenta.push(`${hasta} 23:59:59`);
    }

    const [ventaRows] = await pool.query(
      `SELECT id, fecha_venta, cliente_nombre, metodo_pago, total
       FROM ventas v
       WHERE ${condicionesVenta.join(' AND ')}
       ORDER BY fecha_venta ASC`,
      paramsVenta
    );

    const ventas = [];
    for (const venta of ventaRows) {
      const condicionesDetalle = ['dv.venta_id = ?'];
      const paramsDetalle = [venta.id];
      if (producto_id) {
        condicionesDetalle.push('dv.producto_id = ?');
        paramsDetalle.push(producto_id);
      }

      const [detalle] = await pool.query(
        `SELECT dv.*, p.nombre AS producto_nombre, p.codigo AS producto_codigo
         FROM detalle_ventas dv
         JOIN productos_telas p ON p.id = dv.producto_id
         WHERE ${condicionesDetalle.join(' AND ')}`,
        paramsDetalle
      );

      if (detalle.length > 0) ventas.push({ ...venta, detalle });
    }

    const [inventario] = await pool.query(
      'SELECT * FROM vista_stock_actual ORDER BY nombre ASC'
    );

    generarReporteVentas({ res, filtros: { desde, hasta, producto_id }, ventas, inventario });
  } catch (err) {
    next(err);
  }
}

module.exports = { reporteVentasPdf };
