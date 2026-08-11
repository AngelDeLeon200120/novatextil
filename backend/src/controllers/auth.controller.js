const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// POST /api/auth/login
// Valida credenciales contra la tabla usuarios y devuelve un JWT.
// El mensaje de error es intencionalmente genérico (no revela si el
// email existe o no) para no facilitar enumeración de cuentas.
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new HttpError(400, 'Email y contraseña son obligatorios');
    }

    const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    const usuario = rows[0];

    const passwordValida = usuario ? await bcrypt.compare(password, usuario.password_hash) : false;
    if (!usuario || !passwordValida) {
      throw new HttpError(401, 'Credenciales inválidas');
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '12h' }
    );

    res.json({ token, usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email } });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
// Permite al frontend validar que el token todavía es válido al recargar la app.
async function me(req, res) {
  res.json({ usuario: req.usuario });
}

module.exports = { login, me };
