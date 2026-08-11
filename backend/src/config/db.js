const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones: necesario para poder usar transacciones (pool.getConnection())
// en las operaciones que descuentan inventario al registrar una venta.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'telas_pos',
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true, // devuelve DECIMAL como number en vez de string
});

module.exports = pool;
