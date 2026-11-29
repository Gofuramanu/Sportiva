// src/models/Payment.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payment = sequelize.define(
  'Payment',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    order_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    payment_reference: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
    },
    payment_method: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    payment_status: {
      type: DataTypes.ENUM(
        'Menunggu',
        'Menunggu Verifikasi',
        'Lunas',
        'Gagal',
        'Kedaluwarsa'
      ),
      allowNull: false,
      defaultValue: 'Menunggu',
    },
    verified_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    paid_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'payments',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Payment;
