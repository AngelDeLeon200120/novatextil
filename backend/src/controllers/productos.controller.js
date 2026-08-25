const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// GET /api/productos
// Lista el catálogo con stock actual, total vendido y bandera de stock bajo.
async function listar(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM vista_stock_actual ORDER BY nombre ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// GET /api/productos/:id
async function obtener(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM productos_telas WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) throw new HttpError(404, 'Tela no encontrada');
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// POST /api/productos
async function crear(req, res, next) {
  try {
    const {
      codigo,
      nombre,
      tipo,
      color,
      cantidad_yardas = 0,
      costo_yarda,
      precio_venta_yarda,
      precio_venta_mayor,
      stock_minimo = 5,
    } = req.body;

    if (!codigo || !nombre || !tipo || costo_yarda == null || precio_venta_yarda == null) {
      throw new HttpError(400, 'codigo, nombre, tipo, costo_yarda y precio_venta_yarda son obligatorios');
    }

    const [result] = await pool.query(
      `INSERT INTO productos_telas
        (codigo, nombre, tipo, color, cantidad_yardas, costo_yarda, precio_venta_yarda, precio_venta_mayor, stock_minimo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [codigo, nombre, tipo, color || null, cantidad_yardas, costo_yarda, precio_venta_yarda, precio_venta_mayor || null, stock_minimo]
    );

    const [rows] = await pool.query('SELECT * FROM productos_telas WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return next(new HttpError(409, 'Ya existe una tela con ese código'));
    }
    next(err);
  }
}

// PUT /api/productos/:id
async function actualizar(req, res, next) {
  try {
    const { nombre, tipo, color, costo_yarda, precio_venta_yarda, precio_venta_mayor, stock_minimo, activo } = req.body;

    const [result] = await pool.query(
      `UPDATE productos_telas SET
        nombre = COALESCE(?, nombre),
        tipo = COALESCE(?, tipo),
        color = ?,
        costo_yarda = COALESCE(?, costo_yarda),
        precio_venta_yarda = COALESCE(?, precio_venta_yarda),
        precio_venta_mayor = ?,
        stock_minimo = COALESCE(?, stock_minimo),
        activo = COALESCE(?, activo)
       WHERE id = ?`,
      [nombre, tipo, color, costo_yarda, precio_venta_yarda, precio_venta_mayor || null, stock_minimo, activo, req.params.id]
    );

    if (result.affectedRows === 0) throw new HttpError(404, 'Tela no encontrada');

    const [rows] = await pool.query('SELECT * FROM productos_telas WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// PUT /api/productos/:id/ajustar-stock
// Ajuste manual de inventario (ej. entrada de mercancía nueva, corrección por conteo físico).
async function ajustarStock(req, res, next) {
  try {
    const { cantidad_yardas, motivo } = req.body;
    if (cantidad_yardas == null) throw new HttpError(400, 'cantidad_yardas es obligatorio');

    const [result] = await pool.query(
      `UPDATE productos_telas
       SET cantidad_yardas = cantidad_yardas + ?
       WHERE id = ? AND (cantidad_yardas + ?) >= 0`,
      [cantidad_yardas, req.params.id, cantidad_yardas]
    );

    if (result.affectedRows === 0) {
      throw new HttpError(400, 'No se pudo ajustar el stock (tela inexistente o resultaría en cantidad negativa)');
    }

    const [rows] = await pool.query('SELECT * FROM productos_telas WHERE id = ?', [req.params.id]);
    res.json({ producto: rows[0], motivo: motivo || null });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/productos/:id
// Baja lógica: se conserva el histórico de ventas asociado (FK ON DELETE RESTRICT).
async function eliminar(req, res, next) {
  try {
    const [result] = await pool.query(
      'UPDATE productos_telas SET activo = 0 WHERE id = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) throw new HttpError(404, 'Tela no encontrada');
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, obtener, crear, actualizar, ajustarStock, eliminar };
