// src/routes/authRoutes.js
const express = require('express');
const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../middlewares/authMiddleware');

const router = express.Router();

const TEST_USERS = [
  { id: 1, email: 'admin@sportiva.co.id', name: 'Admin Sportiva', role: 'Admin' },
  { id: 1, email: 'seller1@sportiva.co.id', name: 'Seller Pemilik (ID 1)', role: 'Seller' },
  { id: 2, email: 'seller2@sportiva.co.id', name: 'Seller Lain (ID 2)', role: 'Seller' },
  { id: 3, email: 'customer@sportiva.co.id', name: 'Customer Umum', role: 'Customer' },
];

function signUserToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

router.post('/login', (req, res) => {
  const { email } = req.body || {};
  const user = TEST_USERS.find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Kredensial tidak valid' },
    });
  }

  return res.status(200).json({
    data: {
      user,
      token: signUserToken(user),
    },
    message: 'Login berhasil',
  });
});

// Development/QA endpoint to issue test tokens for T01-T07 RBAC verification
router.get('/demo-tokens', (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Endpoint uji dinonaktifkan di produksi' },
    });
  }

  const tokens = TEST_USERS.map((u) => ({
    ...u,
    token: signUserToken(u),
  }));

  return res.status(200).json({
    data: tokens,
    message: 'Token pengujian RBAC tersedia',
  });
});

module.exports = router;
