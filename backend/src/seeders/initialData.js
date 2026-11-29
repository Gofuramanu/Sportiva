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
    image_url: '/products/running3.jpeg',
    description: 'Size: 40, 41, 42 • Warna: Biru / Oranye • Outsole karet anti-slip',
    seller_id: 1,
  },
  {
    name: 'Bola Sepak Pro Match',
    sku: 'BS-002',
    category_id: 2,
    price: 200000,
    stock: 10,
    status: 'active',
    image_url: '/products/Bola.jpeg',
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
    image_url: '/products/baju1.jpeg',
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
    image_url: '/products/raket1.jpeg',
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
    image_url: '/products/tas2.jpeg',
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
    image_url: '',
    description: 'Tebal 8mm • Eco-friendly TPE • Dilengkapi tali pengikat',
    seller_id: 1,
  },
  {
    name: 'Sepatu Basket Elite',
    sku: 'SB-007',
    category_id: 1,
    price: 1200000,
    stock: 10,
    status: 'active',
    image_url: '/products/sepatu2.jpeg',
    description: 'Size: 40-45 • Warna: Hitam / Putih • Bantalan Cushion Responsif',
    seller_id: 1,
  },
  {
    name: 'Raket Tenis Master',
    sku: 'RT-008',
    category_id: 4,
    price: 2100000,
    stock: 9,
    status: 'active',
    image_url: '/products/tennis2.jpeg',
    description: 'Head Size 100 sq in • Braided Graphite • Open Spin 16x19',
    seller_id: 1,
  },
  {
    name: 'Kacamata Renang Pro',
    sku: 'KR-009',
    category_id: 5,
    price: 220000,
    stock: 19,
    status: 'active',
    image_url: '/products/kacamata2.jpeg',
    description: 'Lensa Anti-Fog UV400 • Seal Silikon Lembut • Dual Strap',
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
