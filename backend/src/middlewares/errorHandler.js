function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error(err);

  const status = err.statusCode || 500;
  const message = err.message || 'Erro interno';
  res.status(status).json({ error: message });
}

module.exports = { errorHandler };
