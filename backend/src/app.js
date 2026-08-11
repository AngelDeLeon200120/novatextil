const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const productosRoutes = require('./routes/productos.routes');
const ventasRoutes = require('./routes/ventas.routes');
const reportesRoutes = require('./routes/reportes.routes');
const errorHandler = require('./middlewares/errorHandler');
const requireAuth = require('./middlewares/auth');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);

// A partir de aquí, todas las rutas requieren sesión iniciada.
app.use('/api/productos', requireAuth, productosRoutes);
app.use('/api/ventas', requireAuth, ventasRoutes);
app.use('/api/reportes', requireAuth, reportesRoutes);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use(errorHandler);

module.exports = app;
