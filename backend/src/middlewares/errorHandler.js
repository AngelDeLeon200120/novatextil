// Middleware centralizado de manejo de errores.
// Los controladores hacen next(err) y aquí se traduce a una respuesta HTTP consistente.
function errorHandler(err, req, res, next) {
  console.error(err);

  const status = err.status || 500;
  const message = err.expose ? err.message : 'Error interno del servidor';

  res.status(status).json({ error: message });
}

module.exports = errorHandler;
