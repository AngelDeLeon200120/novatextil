# Telas POS — Sistema de Inventario y Ventas de Telas

Sistema de inventario y punto de venta (POS) para un negocio de telas, con
soporte de yardas decimales, transacciones SQL para ventas, reportes en PDF
y experiencia mobile-first instalable como PWA.

**Stack:** React + Tailwind (Vite) · Node.js/Express · MySQL · PDFKit

## Estructura del proyecto

```
sistema-inventario-ventas-telas/
├── backend/
│   ├── database/schema.sql       # DDL + datos de ejemplo
│   ├── src/
│   │   ├── config/db.js          # Pool de conexión MySQL
│   │   ├── controllers/          # Lógica de negocio (productos, ventas, reportes)
│   │   ├── routes/                # Definición de endpoints Express
│   │   ├── services/pdf.service.js
│   │   ├── middlewares/errorHandler.js
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
└── frontend/
    ├── public/manifest.json      # Configuración PWA
    ├── src/
    │   ├── api/                  # Clientes axios por recurso
    │   ├── components/           # inventario/, pos/, reportes/, common/
    │   ├── pages/                # PosPage, InventarioPage, ReportesPage
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## 1. Base de datos

1. Crear la base y las tablas ejecutando el script:

```bash
mysql -u root -p < backend/database/schema.sql
```

Esto crea la base `telas_pos`, las tablas `productos_telas`, `ventas`,
`detalle_ventas`, `usuarios`, la vista `vista_stock_actual` y 3 telas de
ejemplo.

Si tu base ya existía antes de agregar el login, solo crea la tabla nueva
(el resto ya existe y `schema.sql` completo daría error de "ya existe"):

```sql
CREATE TABLE usuarios (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre          VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  creado_en       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

## 2. Backend

```bash
cd backend
cp .env.example .env   # ajustar credenciales de MySQL y JWT_SECRET
npm install
npm run dev            # http://localhost:4000
```

### Crear el usuario que podrá iniciar sesión

```bash
npm run crear-usuario -- "Nombre de tu pareja" correo@ejemplo.com contraseñaSegura
```

Este script guarda la contraseña con hash (bcrypt) — nunca en texto plano.
Ejecutarlo de nuevo con el mismo email actualiza esa contraseña.

Todas las rutas de `/api/productos`, `/api/ventas` y `/api/reportes` ahora
requieren sesión iniciada (`Authorization: Bearer <token>`); solo
`/api/auth/login` es pública.

### Endpoints principales

| Método | Ruta                                | Descripción                                   |
|--------|--------------------------------------|------------------------------------------------|
| GET    | `/api/productos`                     | Lista telas con stock, vendido y alerta        |
| GET    | `/api/productos/:id`                 | Detalle de una tela                            |
| POST   | `/api/productos`                     | Crear tela                                     |
| PUT    | `/api/productos/:id`                 | Editar tela                                    |
| PUT    | `/api/productos/:id/ajustar-stock`   | Ajuste manual de inventario (+/-)              |
| DELETE | `/api/productos/:id`                 | Baja lógica (activo = 0)                       |
| GET    | `/api/ventas`                        | Histórico de ventas (`?desde=&hasta=`)         |
| GET    | `/api/ventas/hoy`                    | Resumen de ventas del día                      |
| GET    | `/api/ventas/:id`                    | Detalle de una venta                           |
| POST   | `/api/ventas`                        | Registrar venta (transacción SQL)              |
| PUT    | `/api/ventas/:id/anular`             | Anular venta y reponer stock (transacción)     |
| GET    | `/api/reportes/ventas/pdf`           | Descarga PDF (`?desde=&hasta=&producto_id=`)   |

El registro de ventas usa `SELECT ... FOR UPDATE` dentro de una transacción
para bloquear la fila del producto, validar stock suficiente y descontarlo
de forma atómica junto con la inserción de `ventas`/`detalle_ventas`. Si
cualquier línea falla (ej. stock insuficiente), se hace `ROLLBACK` completo.

## 3. Frontend

```bash
cd frontend
npm install
npm run dev             # http://localhost:5173
```

En desarrollo, Vite redirige `/api` hacia `http://localhost:4000` (ver
`vite.config.js`). Para producción, define `VITE_API_URL` apuntando al
dominio real de la API.

### Pantallas

- **POS** (`/`): grilla táctil de telas, modal de cantidad en yardas con
  atajos +0.25/+0.5/+1/+5, carrito, selector de método de pago y
  confirmación de venta.
- **Inventario** (`/inventario`): tarjetas con stock actual, yardas
  vendidas, alerta de stock bajo, alta/edición de telas y ajuste manual
  de stock.
- **Reportes** (`/reportes`): filtros por fecha (con atajos hoy/7/30 días)
  y por tela, resumen del período y botón de descarga del PDF generado
  por el backend.

La navegación es una barra inferior fija en móvil (`BottomNav.jsx`) y una
barra superior en escritorio/tablet (`TopNav.jsx`), siguiendo un enfoque
mobile-first.

## 4. PWA (instalación en el teléfono)

El proyecto usa `vite-plugin-pwa` (ver `frontend/vite.config.js`) más un
`public/manifest.json` propio. Pasos:

1. Generar los íconos PNG reales a partir de `frontend/public/icons/icon.svg`
   (192×192 y 512×512) con cualquier herramienta, por ejemplo:
   ```bash
   npx pwa-asset-generator frontend/public/icons/icon.svg frontend/public/icons --icon-only --padding "10%"
   ```
   y colócalos como `icon-192.png` / `icon-512.png` en `frontend/public/icons/`.
2. Compilar en modo producción: `npm run build` (genera el service worker).
3. Servir el `dist/` sobre HTTPS (requisito de los navegadores para PWA).
4. En el teléfono, abrir la URL en Chrome/Safari y usar "Agregar a
   pantalla de inicio" / "Instalar app".

## 5. Reportes en PDF

`backend/src/services/pdf.service.js` usa **PDFKit** para generar el PDF
por streaming (sin escribir a disco): incluye resumen del período, tabla
de ventas (fecha, tela, yardas, precio/yd, subtotal) y el estado actual
completo del inventario. El endpoint soporta filtrar por rango de fechas
y/o por tela específica.

## Notas de diseño

- Las yardas se almacenan como `DECIMAL(10,2)` en MySQL (no `FLOAT`) para
  evitar errores de redondeo en cantidades e importes monetarios.
- `mysql2` se configura con `decimalNumbers: true` para que esos campos
  lleguen como `number` de JS en vez de `string`.
- El campo `MONEDA` en `pdf.service.js` está fijo en `'L.'` (Lempiras);
  cámbialo según el país donde opere el negocio.
