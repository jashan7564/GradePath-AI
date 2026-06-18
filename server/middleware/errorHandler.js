function notFound(req, res) {
  res.status(404).json({ ok: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, next) {
  console.error('❌ Server error:', error);
  const status = error.statusCode || 500;
  res.status(status).json({
    ok: false,
    message: status === 500 ? 'Internal server error.' : error.message,
    details: process.env.NODE_ENV === 'production' ? undefined : error.message
  });
}

module.exports = { notFound, errorHandler };
