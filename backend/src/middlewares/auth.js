const jwt = require('jsonwebtoken');
const HttpError = require('../utils/httpError');

// Protege rutas exigiendo "Authorization: Bearer <token>" válido.
// Si el token es válido, adjunta { id, email } en req.usuario.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new HttpError(401, 'No autenticado'));
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    next(new HttpError(401, 'Sesión inválida o expirada'));
  }
}

module.exports = requireAuth;
