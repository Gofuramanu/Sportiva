// src/seeders/initialData.js
const { Category, Product } = require('../models');

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Sepatu', status: 'active' },
  { id: 2, name: 'Alat Olahraga', status: 'active' },
  { id: 3, name: 'Pakaian', status: 'active' },
  { id: 4, name: 'Raket & Badminton', status: 'active' },
  { id: 5, name: 'Aksesoris & Gym', status: 'active' },
  { id: 6, name: 'Arsip Lama', status: 'inactive' },
];

const INITIAL_PRODUCTS = [
  {
    name: 'Sepatu Lari Pro Glide',
    sku: 'SL-001',
    category_id: 1,
    price: 500000,
    stock: 25,
    status: 'active',
    description: 'Size: 40, 41, 42 • Warna: Obsidian White • Outsole karet anti-slip',
    seller_id: 1,
  },
  {
    name: 'Bola Sepak Pro Match',
    sku: 'BS-002',
    category_id: 2,
    price: 200000,
    stock: 10,
    status: 'active',
    description: 'Size: 5 • Standar FIFA Certified • Kulit sintesis PU tahan aus',
    seller_id: 1,
  },
  {
    name: 'Jersey Olahraga Performance',
    sku: 'JO-003',
    category_id: 3,
    price: 150000,
    stock: 0,
    status: 'draft',
    description: 'Size: S, M, L, XL • Dri-Fit Athletic • Cepat kering menyerap keringat',
    seller_id: 1,
  },
  {
    name: 'Raket Badminton Carbon Pro',
    sku: 'RK-004',
    category_id: 4,
    price: 750000,
    stock: 12,
    status: 'active',
    description: 'Tension 30 lbs • High Carbon Fiber • Senar & grip premium',
    seller_id: 1,
  },
  {
    name: 'Tas Gym Duffle Waterproof',
    sku: 'TG-005',
    category_id: 5,
    price: 320000,
    stock: 4,
    status: 'active',
    description: 'Kapasitas 35L • Kompartemen sepatu terpisah • Bahan anti-air',
    seller_id: 1,
  },
  {
    name: 'Matras Yoga Anti-Slip',
    sku: 'MY-006',
    category_id: 5,
    price: 180000,
    stock: 18,
    status: 'archived',
    description: 'Tebal 8mm • Eco-friendly TPE • Dilengkapi tali pengikat',
    seller_id: 1,
  },
];

async function seedInitialData() {
  for (const cat of INITIAL_CATEGORIES) {
    await Category.findOrCreate({
      where: { id: cat.id },
      defaults: cat,
    });
  }

  const count = await Product.count();
  if (count === 0) {
    await Product.bulkCreate(INITIAL_PRODUCTS);
  }
}

module.exports = { seedInitialData };
