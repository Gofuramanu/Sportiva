// src/middlewares/errorHandler.js

/**
 * Global fallback error handler ensuring internal stack traces are never leaked to clients.
 */
exports.notFoundHandler = (req, res) => {
  return res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
    },
  });
};

exports.errorHandler = (err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: {
        code: 'BAD_REQUEST',
        message: 'Format JSON pada request body tidak valid',
      },
    });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('[SERVER_ERROR]', err?.message || err);
  }

  return res.status(500).json({
    error: {
      code: 'SERVER_ERROR',
      message: 'Gangguan server',
    },
  });
};
