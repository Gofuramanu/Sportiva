// src/routes/authRoutes.js
const express = require('express');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { authenticate, getJwtSecret } = require('../middlewares/authMiddleware');
const { hashPassword, verifyPassword } = require('../utils/password');

const router = express.Router();

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
  };
}

function signUserToken(user) {
  return jwt.sign(
    serializeUser(user),
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

router.post('/register', async (req, res, next) => {
  try {
    const { name = '', email = '', phone = '', password = '' } = req.body || {};
    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = String(phone).trim();
    const rawPassword = String(password);

    const fields = {};
    if (cleanName.length < 3) {
      fields.name = 'Nama lengkap minimal 3 karakter.';
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      fields.email = 'Format alamat email tidak valid.';
    }
    if (cleanPhone.replace(/\D/g, '').length < 10) {
      fields.phone = 'Nomor telepon / WhatsApp minimal 10 digit.';
    }
    if (rawPassword.length < 6) {
      fields.password = 'Kata sandi minimal 6 karakter.';
    }

    if (Object.keys(fields).length > 0) {
      return res.status(422).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Periksa kembali data pendaftaran Anda.',
          fields,
        },
      });
    }

    const existing = await User.findOne({ where: { email: cleanEmail } });
    if (existing) {
      return res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'Email sudah terdaftar. Silakan masuk dengan akun Anda.',
          fields: { email: 'Email sudah digunakan' },
        },
      });
    }

    const created = await User.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password_hash: hashPassword(rawPassword),
      role: 'Customer', // Role dikunci ke Customer demi mencegah privilege escalation
      is_active: true,
    });

    const user = serializeUser(created);
    return res.status(201).json({
      data: {
        user,
        token: signUserToken(created),
      },
      message: 'Registrasi akun pelanggan berhasil',
    });
  } catch (err) {
    return next(err);
  }
});

const LOGIN_ALIASES = {
  admin: 'admin@sportiva.co.id',
  customer: 'customer@sportiva.co.id',
  seller1: 'seller1@sportiva.co.id',
  seller2: 'seller2@sportiva.co.id',
};

router.post('/login', async (req, res, next) => {
  try {
    const { email = '', username = '', password = '' } = req.body || {};
    const rawIdentifier = String(email || username).trim().toLowerCase();
    const cleanEmail = LOGIN_ALIASES[rawIdentifier] || rawIdentifier;
    const rawPassword = String(password);

    if (!cleanEmail || !rawPassword) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Username/email dan kata sandi wajib diisi.',
        },
      });
    }

    const found = await User.findOne({ where: { email: cleanEmail, is_active: true } });
    if (!found || !verifyPassword(rawPassword, found.password_hash)) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Kredensial tidak valid',
        },
      });
    }

    const user = serializeUser(found);
    return res.status(200).json({
      data: {
        user,
        token: signUserToken(found),
      },
      message: 'Login berhasil',
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const found = await User.findByPk(req.user.id);
    if (!found || !found.is_active) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Sesi pengguna tidak ditemukan.' },
      });
    }
    return res.status(200).json({
      data: { user: serializeUser(found) },
      message: 'Profil pengguna berhasil dimuat',
    });
  } catch (err) {
    return next(err);
  }
});

// Development/QA endpoint to issue test tokens for T01-T07 RBAC verification
router.get('/demo-tokens', async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Endpoint uji dinonaktifkan di produksi' },
      });
    }

    const dbUsers = await User.findAll({
      where: {
        email: [
          'admin@sportiva.co.id',
          'seller1@sportiva.co.id',
          'seller2@sportiva.co.id',
          'customer@sportiva.co.id',
        ],
      },
      order: [['id', 'ASC']],
    });

    const tokens = dbUsers.map((u) => ({
      ...serializeUser(u),
      token: signUserToken(u),
    }));

    return res.status(200).json({
      data: tokens,
      message: 'Daftar JWT Demo (Admin, Seller1, Seller2, Customer) berhasil dimuat',
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
