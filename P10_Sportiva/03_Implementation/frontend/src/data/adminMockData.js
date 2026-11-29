// src/data/adminMockData.js
// Data dummy terisolasi & konfigurasi status workflow untuk modul P-A00, P-A01, dan P-A04.

export const ORDER_STATUS_CONFIG = {
  Menunggu: {
    label: 'Menunggu',
    badgeClass:
      'border-slate-200 bg-slate-100 text-slate-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
    nextStatuses: ['Diproses', 'Dibatalkan'],
  },
  Diproses: {
    label: 'Diproses',
    badgeClass:
      'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
    nextStatuses: ['Dikirim', 'Siap Diambil', 'Dibatalkan'],
  },
  Dikirim: {
    label: 'Dikirim',
    badgeClass:
      'border-blue-200 bg-blue-50 text-blue-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
    nextStatuses: ['Selesai'],
  },
  'Siap Diambil': {
    label: 'Siap Diambil',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
    nextStatuses: ['Selesai', 'Dibatalkan'],
  },
  Selesai: {
    label: 'Selesai',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    nextStatuses: [],
  },
  Dibatalkan: {
    label: 'Dibatalkan',
    badgeClass:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
    nextStatuses: [],
  },
};

export const PAYMENT_STATUS_CONFIG = {
  Lunas: {
    label: 'Lunas',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  Menunggu: {
    label: 'Menunggu',
    dotClass: 'bg-rose-500 dark:bg-amber-400',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
  },
  'Menunggu Verifikasi': {
    label: 'Menunggu Verifikasi',
    dotClass: 'bg-blue-500 dark:bg-sky-400',
    badgeClass:
      'border-blue-200 bg-blue-50 text-blue-700 dark:border-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300',
  },
  Kedaluwarsa: {
    label: 'Kedaluwarsa',
    dotClass: 'bg-slate-400 dark:bg-zinc-500',
    badgeClass:
      'border-slate-200 bg-slate-100 text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
  },
};

export const INITIAL_ORDERS = [
  {
    id: '#ORD-2026-001',
    date: '15 Mar 2026',
    customerName: 'Budi Santoso',
    initials: 'BS',
    city: 'Kota Yogyakarta',
    address: 'Jl. Kaliurang KM 5.5, Depok, Sleman, DIY',
    total: 1250000,
    paymentStatus: 'Lunas',
    orderStatus: 'Dikirim',
    fulfillment: 'delivery',
    courier: 'JNE Express REG',
    trackingNumber: 'JNE-YGY-8829104',
    items: [
      { sku: 'SL-001', name: 'Sepatu Lari Pro Glide (Size 42)', qty: 2, price: 500000 },
      { sku: 'MY-006', name: 'Matras Yoga Anti-Slip', qty: 1, price: 250000 },
    ],
  },
  {
    id: '#ORD-2026-002',
    date: '15 Mar 2026',
    customerName: 'Siti Aminah',
    initials: 'SA',
    city: 'Sleman, DIY',
    address: 'Jl. Magelang KM 7, Mlati, Sleman, DIY',
    total: 850000,
    paymentStatus: 'Menunggu',
    orderStatus: 'Menunggu',
    fulfillment: 'delivery',
    courier: 'SiCepat Kilat',
    trackingNumber: '',
    items: [
      { sku: 'RK-004', name: 'Raket Badminton Carbon Pro', qty: 1, price: 750000 },
      { sku: 'SC-008', name: 'Shuttlecock Tournament Grade', qty: 1, price: 100000 },
    ],
  },
  {
    id: '#ORD-2026-003',
    date: '14 Mar 2026',
    customerName: 'Andi Wijaya',
    initials: 'AW',
    city: 'Bantul, DIY',
    address: 'Jl. Parangtritis KM 4, Sewon, Bantul, DIY',
    total: 2100000,
    paymentStatus: 'Lunas',
    orderStatus: 'Selesai',
    fulfillment: 'delivery',
    courier: 'J&T Cargo',
    trackingNumber: 'JNT-DIY-5521983',
    items: [
      { sku: 'SL-001', name: 'Sepatu Lari Pro Glide (Size 41)', qty: 3, price: 500000 },
      { sku: 'BS-002', name: 'Bola Sepak Pro Match', qty: 3, price: 200000 },
    ],
  },
  {
    id: '#ORD-2026-004',
    date: '14 Mar 2026',
    customerName: 'Rina Kusuma',
    initials: 'RK',
    city: 'Bandung',
    address: 'Jl. Dago No. 48, Coblong, Kota Bandung',
    total: 640000,
    paymentStatus: 'Lunas',
    orderStatus: 'Diproses',
    fulfillment: 'delivery',
    courier: 'Anteraja NextDay',
    trackingNumber: '',
    items: [
      { sku: 'TG-005', name: 'Tas Gym Duffle Waterproof', qty: 2, price: 320000 },
    ],
  },
  {
    id: '#ORD-2026-005',
    date: '13 Mar 2026',
    customerName: 'Dimas Pratama',
    initials: 'DP',
    city: 'Jakarta Selatan',
    address: 'Jl. Kemang Raya No. 12, Jakarta Selatan',
    total: 450000,
    paymentStatus: 'Lunas',
    orderStatus: 'Menunggu',
    fulfillment: 'delivery',
    courier: 'Paxels SameDay',
    trackingNumber: '',
    items: [
      { sku: 'JO-003', name: 'Jersey Olahraga Performance (L)', qty: 3, price: 150000 },
    ],
  },
  {
    id: '#ORD-2026-006',
    date: '12 Mar 2026',
    customerName: 'Fajar Nugroho',
    initials: 'FN',
    city: 'Kota Yogyakarta',
    address: 'Jl. Malioboro No. 72, Gedongtengen, Yogyakarta',
    total: 950000,
    paymentStatus: 'Lunas',
    orderStatus: 'Siap Diambil',
    fulfillment: 'pickup',
    courier: 'Pickup Gerai Malioboro',
    trackingNumber: '',
    items: [
      { sku: 'RK-004', name: 'Raket Badminton Carbon Pro', qty: 1, price: 750000 },
      { sku: 'BS-002', name: 'Bola Sepak Pro Match', qty: 1, price: 200000 },
    ],
  },
];

export const DISPATCH_PROTOCOL_STEPS = [
  { id: 'barcode', label: 'Verifikasi Barcode SKU', status: 'DONE' },
  { id: 'waybill', label: 'Cetak Thermal Waybill', status: 'DONE' },
  { id: 'handover', label: 'Handover Mitra Ekspedisi', status: 'READY' },
];
