// src/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');

const getJwtSecret = () => process.env.JWT_SECRET || 'sportiva-dev-secret-p10';

/**
 * Verifies Authorization: Bearer <token> header and populates req.user.
 */
exports.authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Token autentikasi tidak ditemukan atau format Bearer tidak valid',
      },
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Token Bearer kosong',
      },
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email,
      name: decoded.name,
    };
    return next();
  } catch {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Sesi telah berakhir atau token JWT tidak valid',
      },
    });
  }
};

/**
 * Role-based access control guard.
 */
exports.authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      error: {
        code: 'FORBIDDEN',
        message: 'Akses ditolak',
      },
    });
  }
  return next();
};

exports.getJwtSecret = getJwtSecret;
