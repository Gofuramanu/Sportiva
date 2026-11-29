// src/app.js
const express = require('express');
const cors = require('cors');
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const stockRoutes = require('./routes/stockRoutes');
const catalogRoutes = require('./routes/catalogRoutes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(
  cors({
    origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Healthcheck
app.get('/api/v1/health', (req, res) => {
  return res.status(200).json({
    data: { status: 'ok', service: 'sportiva-backend-api' },
    message: 'Server Sportiva berjalan normal',
  });
});

// Core Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/stocks', stockRoutes);
app.use('/api/v1/catalog', catalogRoutes);

// Unified 404 & 500 JSON Handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
