// Error simple con status HTTP, para lanzar desde controladores y
// que errorHandler.js decida qué mensaje exponer al cliente.
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.expose = true;
  }
}

module.exports = HttpError;
