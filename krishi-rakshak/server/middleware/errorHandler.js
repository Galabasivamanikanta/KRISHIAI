export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
}

export function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const message = status >= 500 ? 'Server error' : err.message;

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({ error: message });
}
