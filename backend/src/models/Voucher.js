// src/models/Voucher.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Voucher = sequelize.define(
  'Voucher',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    discount_type: {
      type: DataTypes.ENUM('percentage', 'fixed', 'shipping'),
      allowNull: false,
      defaultValue: 'fixed',
    },
    discount_value: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    max_discount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    min_subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    city_restriction: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '',
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'vouchers',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Voucher;
