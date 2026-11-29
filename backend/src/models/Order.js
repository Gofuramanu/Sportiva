// src/models/Order.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define(
  'Order',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    order_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    store_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    fulfillment_type: {
      type: DataTypes.ENUM('delivery', 'pickup'),
      allowNull: false,
      defaultValue: 'delivery',
    },
    shipping_method: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    shipping_cost: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    promo_code: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: '',
    },
    discount_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    total_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    recipient_name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    recipient_phone: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    shipping_city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    shipping_address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: '',
    },
    order_status: {
      type: DataTypes.ENUM(
        'Menunggu',
        'Diproses',
        'Dikirim',
        'Siap Diambil',
        'Selesai',
        'Dibatalkan'
      ),
      allowNull: false,
      defaultValue: 'Menunggu',
    },
    courier: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '',
    },
    tracking_number: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: '',
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'orders',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Order;
