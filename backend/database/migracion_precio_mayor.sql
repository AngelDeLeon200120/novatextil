-- =====================================================================
-- Migracion: precio por mayor
-- Para bases de datos que YA existen (local y produccion en Hostinger).
-- No usa CREATE DATABASE/USE: correr con la base ya seleccionada.
-- =====================================================================

-- precio_venta_mayor es opcional (NULL = esa tela no maneja precio por
-- mayor todavia). Va justo despues de precio_venta_yarda.
ALTER TABLE productos_telas
  ADD COLUMN precio_venta_mayor DECIMAL(10,2) DEFAULT NULL AFTER precio_venta_yarda;

-- Registra que precio se uso en cada linea de venta, para reportes/auditoria.
-- Default 'normal' para no afectar las ventas ya existentes.
ALTER TABLE detalle_ventas
  ADD COLUMN tipo_precio ENUM('normal','mayor') NOT NULL DEFAULT 'normal' AFTER precio_unitario;

CREATE OR REPLACE VIEW vista_stock_actual AS
SELECT
  p.id,
  p.codigo,
  p.nombre,
  p.tipo,
  p.color,
  p.cantidad_yardas                                   AS stock_actual,
  p.stock_minimo,
  (p.cantidad_yardas <= p.stock_minimo)                AS stock_bajo,
  p.costo_yarda,
  p.precio_venta_yarda,
  p.precio_venta_mayor,
  COALESCE(SUM(dv.cantidad_yardas), 0)                 AS total_vendido_yardas,
  COALESCE(SUM(dv.subtotal), 0)                        AS total_vendido_monto
FROM productos_telas p
LEFT JOIN detalle_ventas dv ON dv.producto_id = p.id
LEFT JOIN ventas v ON v.id = dv.venta_id AND v.estado = 'completada'
WHERE p.activo = 1
GROUP BY p.id;
