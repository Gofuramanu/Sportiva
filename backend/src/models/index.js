// src/models/index.js
const sequelize = require('../config/database');
const Category = require('./Category');
const Product = require('./Product');
const User = require('./User');
const Store = require('./Store');
const StoreStock = require('./StoreStock');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Payment = require('./Payment');
const Voucher = require('./Voucher');
const Address = require('./Address');
const Cart = require('./Cart');
const CartItem = require('./CartItem');
const Wishlist = require('./Wishlist');
const WishlistItem = require('./WishlistItem');
const Review = require('./Review');

// Catalog associations
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Multi-branch stock associations
Store.hasMany(StoreStock, { foreignKey: 'store_id', as: 'storeStocks' });
StoreStock.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });
Product.hasMany(StoreStock, { foreignKey: 'product_id', as: 'storeStocks' });
StoreStock.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Order & Payment associations
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Store.hasMany(Order, { foreignKey: 'store_id', as: 'orders' });
Order.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'orderItems' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Order.hasMany(Payment, { foreignKey: 'order_id', as: 'payments' });
Payment.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
User.hasMany(Payment, { foreignKey: 'verified_by', as: 'verifiedPayments' });
Payment.belongsTo(User, { foreignKey: 'verified_by', as: 'verifier' });

// Supporting customer tables (Addresses, Carts, Wishlists, Reviews)
User.hasMany(Address, { foreignKey: 'user_id', as: 'addresses' });
Address.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(Cart, { foreignKey: 'user_id', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
Product.hasMany(CartItem, { foreignKey: 'product_id', as: 'cartItems' });
CartItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Store.hasMany(CartItem, { foreignKey: 'store_id', as: 'cartItems' });
CartItem.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

User.hasOne(Wishlist, { foreignKey: 'user_id', as: 'wishlist' });
Wishlist.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Wishlist.hasMany(WishlistItem, { foreignKey: 'wishlist_id', as: 'items' });
WishlistItem.belongsTo(Wishlist, { foreignKey: 'wishlist_id', as: 'wishlist' });
Product.hasMany(WishlistItem, { foreignKey: 'product_id', as: 'wishlistItems' });
WishlistItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Product.hasMany(Review, { foreignKey: 'product_id', as: 'reviews' });
Review.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

module.exports = {
  sequelize,
  Category,
  Product,
  User,
  Store,
  StoreStock,
  Order,
  OrderItem,
  Payment,
  Voucher,
  Address,
  Cart,
  CartItem,
  Wishlist,
  WishlistItem,
  Review,
};
