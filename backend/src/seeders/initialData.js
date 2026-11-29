// src/seeders/initialData.js
const {
  Category,
  Product,
  User,
  Store,
  StoreStock,
  Voucher,
  Order,
  OrderItem,
  Payment,
} = require('../models');
const { hashPassword } = require('../utils/password');

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Sepatu', status: 'active' },
  { id: 2, name: 'Alat Olahraga', status: 'active' },
  { id: 3, name: 'Pakaian', status: 'active' },
  { id: 4, name: 'Raket & Badminton', status: 'active' },
  { id: 5, name: 'Aksesoris & Gym', status: 'active' },
  { id: 6, name: 'Arsip Lama', status: 'inactive' },
];

const INITIAL_USERS = [
  {
    id: 1,
    name: 'Seller Pemilik (ID 1)',
    email: 'seller1@sportiva.co.id',
    phone: '081200000001',
    role: 'Seller',
    defaultPassword: 'AthleticGear2024!',
    is_active: true,
  },
  {
    id: 2,
    name: 'Seller Lain (ID 2)',
    email: 'seller2@sportiva.co.id',
    phone: '081200000002',
    role: 'Seller',
    defaultPassword: 'AthleticGear2024!',
    is_active: true,
  },
  {
    id: 3,
    name: 'Pelanggan Sportiva',
    email: 'customer@sportiva.co.id',
    phone: '081227889900',
    role: 'Customer',
    defaultPassword: 'cuss123',
    is_active: true,
  },
  {
    id: 4,
    name: 'Admin Sportiva',
    email: 'admin@sportiva.co.id',
    phone: '0274551201',
    role: 'Admin',
    defaultPassword: 'admin123',
    is_active: true,
  },
];

// Produk #1 s.d. #6 dipertahankan urutannya agar T01-T07 (id=6 archived) tetap konsisten
const CORE_PRODUCTS = [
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

// Produk tambahan agar setiap kategori aktif memiliki minimal 4 produk
const BALANCED_EXTRA_PRODUCTS = [
  // Kategori 1: Sepatu (+3 -> 4 produk)
  {
    name: 'Sepatu Basket Elite',
    sku: 'SPT-BSK-001',
    category_id: 1,
    price: 1200000,
    stock: 10,
    status: 'active',
    description: 'Size: 40-45 • Shock Absorption Pro & Non-Marking Traction Grip',
    seller_id: 1,
  },
  {
    name: 'Sepatu Badminton Grip Pro',
    sku: 'SPT-BDM-011',
    category_id: 1,
    price: 920000,
    stock: 15,
    status: 'active',
    description: 'Size: 39-44 • Hex-Grip Non-Marking Gum Rubber untuk lapangan indoor',
    seller_id: 1,
  },
  {
    name: 'Sepatu Bola Firm Ground Striker',
    sku: 'SPT-SPK-014',
    category_id: 1,
    price: 780000,
    stock: 14,
    status: 'active',
    description: 'Size: 39-44 • Firm Ground TPU Blades • Ringan & presisi',
    seller_id: 1,
  },
  // Kategori 2: Alat Olahraga (+3 -> 4 produk)
  {
    name: 'Bola Basket Pro Composite',
    sku: 'SPT-BSK-009',
    category_id: 2,
    price: 490000,
    stock: 16,
    status: 'active',
    description: 'Size 6 & 7 • Composite PU Microfiber • Indoor & Outdoor',
    seller_id: 1,
  },
  {
    name: 'Kacamata Renang Pro UV400',
    sku: 'SPT-RNG-007',
    category_id: 2,
    price: 220000,
    stock: 19,
    status: 'active',
    description: 'Lensa Anti-Fog UV400 • Gasket silikon lembut anti-bocor',
    seller_id: 1,
  },
  {
    name: 'Papan Seluncur Latihan Kickboard',
    sku: 'SPT-RNG-028',
    category_id: 2,
    price: 145000,
    stock: 19,
    status: 'active',
    description: 'Closed-Cell EVA Foam • Ergonomis untuk latihan renang',
    seller_id: 1,
  },
  // Kategori 3: Pakaian (+3 -> 4 produk)
  {
    name: 'Jersey Basket NBA Court',
    sku: 'SPT-BSK-008',
    category_id: 3,
    price: 750000,
    stock: 3,
    status: 'active',
    description: 'Size: S-XL • Double-knit breathable Dri-Fit mesh',
    seller_id: 1,
  },
  {
    name: 'Jersey Tim Sepak Bola Matchday',
    sku: 'SPT-SPK-016',
    category_id: 3,
    price: 215000,
    stock: 25,
    status: 'active',
    description: 'Size: S-XL • Dry-Tech Micro Jacquard 145gsm anti-gerah',
    seller_id: 1,
  },
  {
    name: 'Singlet Lari Marathon Breathable',
    sku: 'SPT-LAR-018',
    category_id: 3,
    price: 195000,
    stock: 22,
    status: 'active',
    description: 'Size: S-XL • Featherweight Mesh 95gsm + Reflective Trim',
    seller_id: 1,
  },
  // Kategori 4: Raket & Badminton (+3 -> 4 produk)
  {
    name: 'Shuttlecock Turnamen Isi 12',
    sku: 'SPT-BDM-012',
    category_id: 4,
    price: 165000,
    stock: 40,
    status: 'active',
    description: 'Bulu angsa Grade A • Dual-Layer Natural Cork • Speed 77/78',
    seller_id: 1,
  },
  {
    name: 'Raket Tenis Master Graphite',
    sku: 'SPT-TNS-005',
    category_id: 4,
    price: 2100000,
    stock: 9,
    status: 'active',
    description: 'Head Size 100 sq in • 16x19 Open Spin • 300g Unstrung',
    seller_id: 1,
  },
  {
    name: 'Tas Raket Thermo 6R Pro',
    sku: 'SPT-BDM-013',
    category_id: 4,
    price: 385000,
    stock: 11,
    status: 'active',
    description: 'Muat 6 raket • Thermal Foil Lining pelindung senar',
    seller_id: 1,
  },
  // Kategori 5: Aksesoris & Gym (+2 aktif -> 4 produk di kategori 5)
  {
    name: 'Botol Minum Insulated 750ml',
    sku: 'SPT-AKS-024',
    category_id: 5,
    price: 185000,
    stock: 30,
    status: 'active',
    description: 'Stainless Steel 304 Vacuum • Tahan dingin 24 jam • BPA Free',
    seller_id: 1,
  },
  {
    name: 'Tas Pinggang Lari Hydropack',
    sku: 'SPT-LAR-019',
    category_id: 5,
    price: 175000,
    stock: 24,
    status: 'active',
    description: 'Neoprene Lycra anti-guncang • Slot botol 250ml & ponsel 6.8"',
    seller_id: 1,
  },
  // Produk tambahan agar seluruh 28 SKU storefront tersedia nyata di database
  { name: 'Raket Badminton X', sku: 'SPT-BDM-002', category_id: 4, price: 850000, stock: 14, status: 'active', description: 'High Modulus Carbon Graphite • Max 30 lbs', seller_id: 1 },
  { name: 'Bola Sepak Pro', sku: 'SPT-SPK-003', category_id: 2, price: 450000, stock: 28, status: 'active', description: 'Thermal Bonded Seamless Panel • Size 4 & 5', seller_id: 1 },
  { name: 'Running Shoes Ultra', sku: 'SPT-LAR-004', category_id: 1, price: 1500000, stock: 7, status: 'active', description: 'NitroFoam Ultra + Carbon Plate • 245g', seller_id: 1 },
  { name: 'Tas Gym Waterproof', sku: 'SPT-AKS-006', category_id: 5, price: 350000, stock: 22, status: 'active', description: '900D Ripstop Polyester Waterproof • 35L/45L', seller_id: 1 },
  { name: 'Tas Ransel Basket Court 32L', sku: 'SPT-BSK-010', category_id: 5, price: 420000, stock: 13, status: 'active', description: '32 Liter + Slot Bola & Laptop 15"', seller_id: 1 },
  { name: 'Sarung Tangan Kiper Latex Pro', sku: 'SPT-SPK-015', category_id: 5, price: 340000, stock: 16, status: 'active', description: '4mm Contact Grip Latex • Hybrid Negative Cut', seller_id: 1 },
  { name: 'Sepatu Lari Tempo Daily Trainer', sku: 'SPT-LAR-017', category_id: 1, price: 890000, stock: 15, status: 'active', description: 'Dual-Density EVA Cloud Cushion • Drop 9mm', seller_id: 1 },
  { name: 'Bola Tenis Championship Can (Isi 3)', sku: 'SPT-TNS-020', category_id: 2, price: 115000, stock: 35, status: 'active', description: 'ITF Approved Pressurized • High-Vis Wool Felt', seller_id: 1 },
  { name: 'Sepatu Tenis All-Court Baseline', sku: 'SPT-TNS-021', category_id: 1, price: 1350000, stock: 11, status: 'active', description: 'Herringbone Rubber + TPU Drag Guard', seller_id: 1 },
  { name: 'Raket Tenis All-Round 285g', sku: 'SPT-TNS-022', category_id: 4, price: 1680000, stock: 10, status: 'active', description: 'Head Size 100 sq in • 285g Unstrung', seller_id: 1 },
  { name: 'Matras Yoga Anti-Slip TPE 8mm', sku: 'SPT-AKS-023', category_id: 5, price: 250000, stock: 20, status: 'active', description: 'Eco-Friendly High-Density TPE 8mm', seller_id: 1 },
  { name: 'Kaos Kaki Kompresi Athletic Crew', sku: 'SPT-AKS-025', category_id: 5, price: 89000, stock: 45, status: 'active', description: 'Arch Support + Anti-Blister Cushion', seller_id: 1 },
  { name: 'Baju Renang Jammer Chlorine-Proof', sku: 'SPT-RNG-026', category_id: 3, price: 360000, stock: 16, status: 'active', description: 'Endurance+ PBT Chlorine Resistant • UPF 50+', seller_id: 1 },
  { name: 'Topi Renang Silikon Aero Cap', sku: 'SPT-RNG-027', category_id: 5, price: 110000, stock: 28, status: 'active', description: '100% Tear-Resistant Silicone • 3D Ergonomic', seller_id: 1 },
];

const INITIAL_STORES = [
  {
    code: 'YGY-01',
    name: 'Sportiva Store Malioboro',
    city: 'Kota Yogyakarta',
    address: 'Jl. Malioboro No. 88, Sosromenduran, Gedongtengen, Kota Yogyakarta',
    open_hours: '09:00 - 21:00 WIB',
    phone: '(0274) 551-201',
    is_primary_zone: true,
    is_active: true,
  },
  {
    code: 'YGY-02',
    name: 'Sportiva Store Bantul',
    city: 'Kabupaten Bantul',
    address: 'Jl. Bantul KM 4,5, Panggungharjo, Sewon, Kabupaten Bantul',
    open_hours: '09:00 - 20:30 WIB',
    phone: '(0274) 379-822',
    is_primary_zone: true,
    is_active: true,
  },
  {
    code: 'YGY-03',
    name: 'Sportiva Store Sleman (JCM)',
    city: 'Kabupaten Sleman',
    address: 'Jl. Magelang KM 6, Sinduadi, Mlati, Kabupaten Sleman',
    open_hours: '10:00 - 22:00 WIB',
    phone: '(0274) 862-410',
    is_primary_zone: true,
    is_active: true,
  },
  {
    code: 'YGY-04',
    name: 'Sportiva Store Gejayan (Depok)',
    city: 'Kabupaten Sleman',
    address: 'Jl. Affandi No. 19, Caturtunggal, Depok, Kabupaten Sleman',
    open_hours: '09:00 - 21:00 WIB',
    phone: '(0274) 540-915',
    is_primary_zone: false,
    is_active: true,
  },
  {
    code: 'YGY-05',
    name: 'Sportiva Store Ambarrukmo',
    city: 'Kabupaten Sleman',
    address: 'Jl. Laksda Adisucipto No. 80, Caturtunggal, Depok, Sleman',
    open_hours: '10:00 - 22:00 WIB',
    phone: '(0274) 433-112',
    is_primary_zone: false,
    is_active: true,
  },
];

const INITIAL_VOUCHERS = [
  {
    code: 'SPORTIVA10',
    title: 'Diskon 10% Perlengkapan Olahraga (Maks. Rp 250.000)',
    discount_type: 'percentage',
    discount_value: 10,
    max_discount: 250000,
    min_subtotal: 0,
    city_restriction: '',
    is_active: true,
  },
  {
    code: 'JOGJAHEMAT',
    title: 'Potongan Rp 50.000 Khusus Wilayah Yogyakarta',
    discount_type: 'fixed',
    discount_value: 50000,
    max_discount: 50000,
    min_subtotal: 250000,
    city_restriction: 'Kota Yogyakarta',
    is_active: true,
  },
  {
    code: 'ONGKIRGRATIS',
    title: 'Subsidi Ongkir Rp 20.000',
    discount_type: 'shipping',
    discount_value: 20000,
    max_discount: 20000,
    min_subtotal: 100000,
    city_restriction: '',
    is_active: true,
  },
];

async function seedInitialData() {
  for (const user of INITIAL_USERS) {
    const { defaultPassword, ...userFields } = user;
    const passwordHash = hashPassword(defaultPassword);
    const [row, created] = await User.findOrCreate({
      where: { email: userFields.email },
      defaults: {
        ...userFields,
        password_hash: passwordHash,
      },
    });
    // Sinkronkan password demo terbaru untuk admin/customer jika akun sudah ada sebelumnya
    if (!created && (userFields.email === 'admin@sportiva.co.id' || userFields.email === 'customer@sportiva.co.id')) {
      await row.update({ name: userFields.name, password_hash: passwordHash });
    }
  }

  for (const cat of INITIAL_CATEGORIES) {
    await Category.findOrCreate({
      where: { id: cat.id },
      defaults: cat,
    });
  }

  for (const store of INITIAL_STORES) {
    await Store.findOrCreate({
      where: { code: store.code },
      defaults: store,
    });
  }

  for (const voucher of INITIAL_VOUCHERS) {
    await Voucher.findOrCreate({
      where: { code: voucher.code },
      defaults: voucher,
    });
  }

  const count = await Product.count();
  if (count === 0) {
    await Product.bulkCreate(CORE_PRODUCTS);
  }

  for (const extra of BALANCED_EXTRA_PRODUCTS) {
    await Product.findOrCreate({
      where: { sku: extra.sku },
      defaults: extra,
    });
  }

  const stores = await Store.findAll({ order: [['id', 'ASC']] });
  const products = await Product.findAll({ order: [['id', 'ASC']] });
  if (stores.length > 0 && products.length > 0) {
    for (const prod of products) {
      const totalStock = Math.max(0, Number(prod.stock) || 0);
      const baseShare = Math.floor(totalStock / stores.length);
      let remainder = totalStock % stores.length;
      for (const st of stores) {
        const branchStock = baseShare + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder -= 1;
        await StoreStock.findOrCreate({
          where: { store_id: st.id, product_id: prod.id },
          defaults: {
            store_id: st.id,
            product_id: prod.id,
            stock: branchStock,
          },
        });
      }
    }
  }

  // Seed pesanan awal ke SQLite agar Admin P-A04 dapat mengubah & menyimpan status secara permanen
  const orderCount = await Order.count();
  if (orderCount === 0) {
    const custUser = await User.findOne({ where: { email: 'customer@sportiva.co.id' } });
    const malioboro = await Store.findOne({ where: { code: 'YGY-01' } });
    const seedOrders = [
      {
        order_number: '#ORD-2026-001',
        recipient_name: 'Budi Santoso',
        recipient_phone: '081227889901',
        shipping_city: 'Kota Yogyakarta',
        shipping_address: 'Jl. Kaliurang KM 5.5, Depok, Sleman, DIY',
        fulfillment_type: 'delivery',
        shipping_method: 'JNE Express REG',
        courier: 'JNE Express REG',
        tracking_number: 'JNE-YGY-8829104',
        subtotal: 1250000,
        shipping_cost: 0,
        discount_amount: 0,
        total_amount: 1250000,
        order_status: 'Dikirim',
        payment_status: 'Lunas',
        payment_method: 'Virtual Account BCA',
        items: [
          { sku: 'SL-001', name: 'Sepatu Lari Pro Glide (Size 42)', qty: 2, price: 500000 },
          { sku: 'MY-006', name: 'Matras Yoga Anti-Slip', qty: 1, price: 250000 },
        ],
      },
      {
        order_number: '#ORD-2026-002',
        recipient_name: 'Siti Aminah',
        recipient_phone: '081227889902',
        shipping_city: 'Sleman, DIY',
        shipping_address: 'Jl. Magelang KM 7, Mlati, Sleman, DIY',
        fulfillment_type: 'delivery',
        shipping_method: 'SiCepat Kilat',
        courier: 'SiCepat Kilat',
        tracking_number: '',
        subtotal: 850000,
        shipping_cost: 0,
        discount_amount: 0,
        total_amount: 850000,
        order_status: 'Menunggu',
        payment_status: 'Menunggu Verifikasi',
        payment_method: 'QRIS',
        items: [{ sku: 'RK-004', name: 'Raket Badminton Carbon Pro', qty: 1, price: 850000 }],
      },
      {
        order_number: '#ORD-2026-003',
        recipient_name: 'Andi Wijaya',
        recipient_phone: '081227889903',
        shipping_city: 'Bantul, DIY',
        shipping_address: 'Jl. Parangtritis KM 4, Sewon, Bantul, DIY',
        fulfillment_type: 'delivery',
        shipping_method: 'J&T Cargo',
        courier: 'J&T Cargo',
        tracking_number: 'JNT-DIY-5521983',
        subtotal: 2100000,
        shipping_cost: 0,
        discount_amount: 0,
        total_amount: 2100000,
        order_status: 'Selesai',
        payment_status: 'Lunas',
        payment_method: 'Virtual Account Mandiri',
        items: [
          { sku: 'SL-001', name: 'Sepatu Lari Pro Glide (Size 41)', qty: 3, price: 500000 },
          { sku: 'BS-002', name: 'Bola Sepak Pro Match', qty: 3, price: 200000 },
        ],
      },
      {
        order_number: '#ORD-2026-004',
        recipient_name: 'Rina Kusuma',
        recipient_phone: '081227889904',
        shipping_city: 'Bandung',
        shipping_address: 'Jl. Dago No. 48, Coblong, Kota Bandung',
        fulfillment_type: 'delivery',
        shipping_method: 'Anteraja NextDay',
        courier: 'Anteraja NextDay',
        tracking_number: '',
        subtotal: 640000,
        shipping_cost: 0,
        discount_amount: 0,
        total_amount: 640000,
        order_status: 'Diproses',
        payment_status: 'Lunas',
        payment_method: 'E-Wallet GoPay',
        items: [{ sku: 'TG-005', name: 'Tas Gym Duffle Waterproof', qty: 2, price: 320000 }],
      },
      {
        order_number: '#ORD-2026-005',
        recipient_name: 'Dimas Pratama',
        recipient_phone: '081227889905',
        shipping_city: 'Jakarta Selatan',
        shipping_address: 'Jl. Kemang Raya No. 12, Jakarta Selatan',
        fulfillment_type: 'delivery',
        shipping_method: 'Paxels SameDay',
        courier: 'Paxels SameDay',
        tracking_number: '',
        subtotal: 450000,
        shipping_cost: 0,
        discount_amount: 0,
        total_amount: 450000,
        order_status: 'Menunggu',
        payment_status: 'Lunas',
        payment_method: 'Virtual Account BRI',
        items: [{ sku: 'JO-003', name: 'Jersey Olahraga Performance (L)', qty: 3, price: 150000 }],
      },
      {
        order_number: '#ORD-2026-006',
        recipient_name: 'Fajar Nugroho',
        recipient_phone: '081227889906',
        shipping_city: 'Kota Yogyakarta',
        shipping_address: 'Jl. Malioboro No. 72, Gedongtengen, Yogyakarta',
        fulfillment_type: 'pickup',
        shipping_method: 'Pickup Gerai Malioboro',
        courier: 'Pickup Gerai Malioboro',
        tracking_number: '',
        subtotal: 950000,
        shipping_cost: 0,
        discount_amount: 0,
        total_amount: 950000,
        order_status: 'Siap Diambil',
        payment_status: 'Lunas',
        payment_method: 'COD Gerai',
        items: [
          { sku: 'RK-004', name: 'Raket Badminton Carbon Pro', qty: 1, price: 750000 },
          { sku: 'BS-002', name: 'Bola Sepak Pro Match', qty: 1, price: 200000 },
        ],
      },
    ];

    for (const s of seedOrders) {
      const { items, payment_status, payment_method, ...orderData } = s;
      const createdOrd = await Order.create({
        ...orderData,
        user_id: custUser ? custUser.id : 3,
        store_id: malioboro ? malioboro.id : 1,
        notes: '',
      });
      await OrderItem.bulkCreate(
        items.map((it) => ({
          order_id: createdOrd.id,
          product_id: 1,
          product_name_snapshot: it.name,
          sku_snapshot: it.sku,
          unit_price: it.price,
          quantity: it.qty,
          subtotal: it.price * it.qty,
        }))
      );
      await Payment.create({
        order_id: createdOrd.id,
        payment_reference: `PAY-${createdOrd.order_number.replace('#', '')}`,
        payment_method,
        amount: createdOrd.total_amount,
        payment_status,
        paid_at: payment_status === 'Lunas' ? new Date() : null,
      });
    }
  }
}

module.exports = { seedInitialData };
