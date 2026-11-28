// src/models/index.js
const sequelize = require('../config/database');
const Category = require('./Category');
const Product = require('./Product');

Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

module.exports = {
  sequelize,
  Category,
  Product,
};
