-- =====================================================================
-- Sistema de Inventario y Ventas de Telas - Esquema MySQL
-- Version para Hostinger: sin CREATE DATABASE / USE, porque el usuario
-- de hosting solo tiene permisos sobre su propia base con prefijo
-- (ej. u697561890_telas_pos), no para crear ni usar "telas_pos" a secas.
-- Importar este archivo con la base ya seleccionada en phpMyAdmin.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tabla: productos_telas
-- Catálogo de telas. Las cantidades se manejan en yardas con 2 decimales
-- para soportar fracciones (ej. 2.5 yardas).
-- ---------------------------------------------------------------------
CREATE TABLE productos_telas (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo              VARCHAR(30)  NOT NULL UNIQUE,
  nombre              VARCHAR(120) NOT NULL,
  tipo                VARCHAR(60)  NOT NULL,          -- ej: Algodón, Lino, Seda, Poliéster
  color               VARCHAR(60)  DEFAULT NULL,
  cantidad_yardas     DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  costo_yarda         DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  precio_venta_yarda  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  precio_venta_mayor  DECIMAL(10,2) DEFAULT NULL,       -- opcional: precio para ventas al por mayor
  stock_minimo        DECIMAL(10,2) NOT NULL DEFAULT 5.00,
  activo              TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                       ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_cantidad_no_negativa CHECK (cantidad_yardas >= 0),
  CONSTRAINT chk_precios_no_negativos CHECK (costo_yarda >= 0 AND precio_venta_yarda >= 0)
) ENGINE=InnoDB;

CREATE INDEX idx_productos_tipo ON productos_telas (tipo);
CREATE INDEX idx_productos_activo ON productos_telas (activo);

-- ---------------------------------------------------------------------
-- Tabla: ventas
-- Encabezado de cada venta (puede incluir varias telas).
-- ---------------------------------------------------------------------
CREATE TABLE ventas (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fecha_venta     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cliente_nombre  VARCHAR(120) DEFAULT NULL,
  metodo_pago     ENUM('efectivo','tarjeta','transferencia') NOT NULL DEFAULT 'efectivo',
  total           DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  estado          ENUM('completada','anulada') NOT NULL DEFAULT 'completada',
  creado_en       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_ventas_fecha ON ventas (fecha_venta);
CREATE INDEX idx_ventas_estado ON ventas (estado);

-- ---------------------------------------------------------------------
-- Tabla: detalle_ventas
-- Líneas de detalle: qué tela, cuántas yardas, a qué precio.
-- ---------------------------------------------------------------------
CREATE TABLE detalle_ventas (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  venta_id          INT UNSIGNED NOT NULL,
  producto_id       INT UNSIGNED NOT NULL,
  cantidad_yardas   DECIMAL(10,2) NOT NULL,
  precio_unitario   DECIMAL(10,2) NOT NULL,
  tipo_precio       ENUM('normal','mayor') NOT NULL DEFAULT 'normal',
  subtotal          DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_detalle_venta
    FOREIGN KEY (venta_id) REFERENCES ventas (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto
    FOREIGN KEY (producto_id) REFERENCES productos_telas (id)
    ON DELETE RESTRICT,
  CONSTRAINT chk_cantidad_detalle_positiva CHECK (cantidad_yardas > 0)
) ENGINE=InnoDB;

CREATE INDEX idx_detalle_venta ON detalle_ventas (venta_id);
CREATE INDEX idx_detalle_producto ON detalle_ventas (producto_id);

-- ---------------------------------------------------------------------
-- Tabla: usuarios
-- Acceso al sistema. El hash de la contraseña se genera con el script
-- backend/src/scripts/crearUsuario.js (nunca se guarda en texto plano).
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre          VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  creado_en       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Vista: vista_stock_actual
-- Resumen rápido de existencias, útil para el dashboard de inventario.
-- ---------------------------------------------------------------------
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

-- ---------------------------------------------------------------------
-- Datos de ejemplo (opcional, útil para desarrollo/pruebas)
-- ---------------------------------------------------------------------
INSERT INTO productos_telas (codigo, nombre, tipo, color, cantidad_yardas, costo_yarda, precio_venta_yarda, stock_minimo)
VALUES
  ('TEL-001', 'Algodón Popelina', 'Algodón', 'Blanco', 45.50, 3.20, 5.50, 10),
  ('TEL-002', 'Lino Natural', 'Lino', 'Beige', 20.00, 6.00, 9.75, 5),
  ('TEL-003', 'Seda Charmeuse', 'Seda', 'Rojo', 12.75, 12.50, 18.00, 3);
