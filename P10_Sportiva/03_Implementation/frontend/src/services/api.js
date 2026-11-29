// src/services/api.js
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const TOKEN_STORAGE_KEY = 'sportiva_token';
const MOCK_STORAGE_KEY = 'sportiva_mock_products';
const MOCK_ACTIVE_KEY = 'sportiva_use_mock';

export class ApiError extends Error {
  constructor({ status, code, message, fields = null }) {
    super(message || 'Terjadi kesalahan pada sistem');
    this.name = 'ApiError';
    this.status = status;
    this.code = code || `HTTP_${status}`;
    this.fields = fields;
  }
}

export const getAuthToken = () => localStorage.getItem(TOKEN_STORAGE_KEY) || '';

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token.trim());
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};

export const isMockMode = () => {
  const forced = import.meta.env.VITE_USE_MOCK;
  if (forced === 'true') return true;
  return localStorage.getItem(MOCK_ACTIVE_KEY) === 'true';
};

export const setMockMode = (enabled) => {
  if (enabled) {
    localStorage.setItem(MOCK_ACTIVE_KEY, 'true');
  } else {
    localStorage.removeItem(MOCK_ACTIVE_KEY);
  }
};

export const PRODUCT_CATEGORIES = [
  { id: 1, name: 'Sepatu', status: 'active' },
  { id: 2, name: 'Alat Olahraga', status: 'active' },
  { id: 3, name: 'Pakaian', status: 'active' },
  { id: 4, name: 'Raket & Badminton', status: 'active' },
  { id: 5, name: 'Aksesoris & Gym', status: 'active' },
];

const ALL_MOCK_CATEGORIES = [
  ...PRODUCT_CATEGORIES,
  { id: 6, name: 'Arsip Lama', status: 'inactive' },
];

const INITIAL_MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Sepatu Lari Pro Glide',
    sku: 'SL-001',
    category_id: 1,
    price: 500000,
    stock: 25,
    status: 'active',
    image_url: '/products/running3.jpeg',
    description: 'Size: 40, 41, 42 • Warna: Biru / Oranye • Outsole karet anti-slip',
    seller_id: 1,
    created_at: '2026-03-15T08:00:00.000Z',
  },
  {
    id: 2,
    name: 'Bola Sepak Pro Match',
    sku: 'BS-002',
    category_id: 2,
    price: 200000,
    stock: 10,
    status: 'active',
    image_url: '/products/Bola.jpeg',
    description: 'Size: 5 • Standar FIFA Certified • Kulit sintesis PU tahan aus',
    seller_id: 1,
    created_at: '2026-03-14T09:30:00.000Z',
  },
  {
    id: 3,
    name: 'Jersey Olahraga Performance',
    sku: 'JO-003',
    category_id: 3,
    price: 150000,
    stock: 0,
    status: 'draft',
    image_url: '/products/baju1.jpeg',
    description: 'Size: S, M, L, XL • Dri-Fit Athletic • Cepat kering menyerap keringat',
    seller_id: 1,
    created_at: '2026-03-13T10:15:00.000Z',
  },
  {
    id: 4,
    name: 'Raket Badminton Carbon Pro',
    sku: 'RK-004',
    category_id: 4,
    price: 750000,
    stock: 12,
    status: 'active',
    image_url: '/products/raket1.jpeg',
    description: 'Tension 30 lbs • High Carbon Fiber • Senar & grip premium',
    seller_id: 1,
    created_at: '2026-03-12T14:20:00.000Z',
  },
  {
    id: 5,
    name: 'Tas Gym Duffle Waterproof',
    sku: 'TG-005',
    category_id: 5,
    price: 320000,
    stock: 4,
    status: 'active',
    image_url: '/products/tas2.jpeg',
    description: 'Kapasitas 35L • Kompartemen sepatu terpisah • Bahan anti-air',
    seller_id: 1,
    created_at: '2026-03-11T11:00:00.000Z',
  },
  {
    id: 6,
    name: 'Matras Yoga Anti-Slip',
    sku: 'MY-006',
    category_id: 5,
    price: 180000,
    stock: 18,
    status: 'archived',
    image_url: '',
    description: 'Tebal 8mm • Eco-friendly TPE • Dilengkapi tali pengikat',
    seller_id: 1,
    created_at: '2026-03-10T16:45:00.000Z',
  },
  {
    id: 7,
    name: 'Sepatu Basket Elite',
    sku: 'SB-007',
    category_id: 1,
    price: 1200000,
    stock: 10,
    status: 'active',
    image_url: '/products/sepatu2.jpeg',
    description: 'Size: 40-45 • Warna: Hitam / Putih • Bantalan Cushion Responsif',
    seller_id: 1,
    created_at: '2026-03-09T10:00:00.000Z',
  },
  {
    id: 8,
    name: 'Raket Tenis Master',
    sku: 'RT-008',
    category_id: 4,
    price: 2100000,
    stock: 9,
    status: 'active',
    image_url: '/products/tennis2.jpeg',
    description: 'Head Size 100 sq in • Braided Graphite • Open Spin 16x19',
    seller_id: 1,
    created_at: '2026-03-08T10:00:00.000Z',
  },
  {
    id: 9,
    name: 'Kacamata Renang Pro',
    sku: 'KR-009',
    category_id: 5,
    price: 220000,
    stock: 19,
    status: 'active',
    image_url: '/products/kacamata2.jpeg',
    description: 'Lensa Anti-Fog UV400 • Seal Silikon Lembut • Dual Strap',
    seller_id: 1,
    created_at: '2026-03-07T10:00:00.000Z',
  },
];

function decodeMockUserFromToken(token) {
  if (!token) return null;
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  try {
    const pad = parts[1].length % 4 === 0 ? '' : '='.repeat(4 - (parts[1].length % 4));
    const json = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/') + pad);
    const decoded = JSON.parse(json);
    if (!decoded || !decoded.role) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function createLocalDemoTokens() {
  const encode = (obj) =>
    btoa(JSON.stringify(obj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const users = [
    { id: 1, email: 'admin@sportiva.co.id', name: 'Admin Sportiva', role: 'Admin' },
    { id: 1, email: 'seller1@sportiva.co.id', name: 'Seller Pemilik (ID 1)', role: 'Seller' },
    { id: 2, email: 'seller2@sportiva.co.id', name: 'Seller Lain (ID 2)', role: 'Seller' },
    { id: 3, email: 'customer@sportiva.co.id', name: 'Customer Umum', role: 'Customer' },
  ];
  return users.map((u) => ({
    ...u,
    token: `${header}.${encode({ ...u, exp: Math.floor(Date.now() / 1000) + 86400 })}.demo_sig`,
  }));
}

function getMockData() {
  const stored = localStorage.getItem(MOCK_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // fallback to initial seed
    }
  }
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_PRODUCTS));
  return INITIAL_MOCK_PRODUCTS;
}

function saveMockData(list) {
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(list));
}

function validateMockInput(body, { requireAll = true } = {}) {
  const errors = {};
  const { name, category_id, price, stock, status } = body || {};
  if (requireAll || name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 3) errors.name = 'Nama minimal 3 karakter';
  }
  if (requireAll || price !== undefined) {
    const numPrice = Number(price);
    if (price === '' || price === null || price === undefined || Number.isNaN(numPrice) || numPrice <= 0) {
      errors.price = 'Harga harus > 0';
    }
  }
  if (stock !== undefined && stock !== null && stock !== '') {
    const numStock = Number(stock);
    if (Number.isNaN(numStock) || !Number.isInteger(numStock) || numStock < 0) {
      errors.stock = 'Stok tidak boleh negatif';
    }
  }
  if (requireAll || category_id !== undefined) {
    if (!category_id || Number(category_id) <= 0) errors.category_id = 'Kategori wajib diisi';
  }
  if (status !== undefined && !['active', 'draft', 'archived'].includes(status)) {
    errors.status = 'Status harus bernilai active, draft, atau archived';
  }
  return errors;
}

function handleMockRequest(endpoint, { method = 'GET', body, params } = {}) {
  if (endpoint === '/auth/demo-tokens' && method === 'GET') {
    return { data: createLocalDemoTokens(), message: 'Token demo lokal tersedia' };
  }

  if (endpoint === '/auth/login' && method === 'POST') {
    const emailInput = String(body?.email || '').trim().toLowerCase();
    const matched = createLocalDemoTokens().find(
      (u) => u.email.toLowerCase() === emailInput
    );
    if (!matched) {
      throw new ApiError({
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Kredensial tidak valid',
      });
    }
    const { token, ...user } = matched;
    return { data: { user, token }, message: 'Login berhasil' };
  }

  const products = getMockData();

  // 1. GET /products (List)
  if (endpoint === '/products' && method === 'GET') {
    let result = [...products];
    const q = params?.q?.toLowerCase();
    const category = params?.category;
    const status = params?.status;
    const sort = params?.sort || 'created_at';
    const order = (params?.order || 'desc').toLowerCase();
    const page = parseInt(params?.page || '1', 10);
    const limit = parseInt(params?.limit || '10', 10);

    if (q) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }
    if (category) {
      result = result.filter((p) => String(p.category_id) === String(category));
    }
    if (status) {
      result = result.filter((p) => p.status === status);
    }

    result.sort((a, b) => {
      let valA = a[sort];
      let valB = b[sort];
      if (sort === 'price' || sort === 'stock') {
        valA = Number(valA) || 0;
        valB = Number(valB) || 0;
      } else {
        valA = String(valA || '').toLowerCase();
        valB = String(valB || '').toLowerCase();
      }
      if (valA < valB) return order === 'asc' ? -1 : 1;
      if (valA > valB) return order === 'asc' ? 1 : -1;
      return 0;
    });

    const total = result.length;
    const offset = (page - 1) * limit;
    const paged = result.slice(offset, offset + limit);

    return { data: paged, total, page, limit };
  }

  // 2. GET /products/:id (Detail)
  const detailMatch = endpoint.match(/^\/products\/([^/]+)$/);
  if (detailMatch && method === 'GET') {
    const id = detailMatch[1];
    const found = products.find((p) => String(p.id) === String(id));
    if (!found) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Produk tidak ditemukan' });
    }
    return { data: found };
  }

  // Protected write endpoints enforce Bearer token & RBAC even in Mock Mode
  const user = decodeMockUserFromToken(getAuthToken());
  if (!user) {
    throw new ApiError({
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Token autentikasi tidak ditemukan atau tidak valid. Klik "Set Bearer Token" di kanan atas.',
    });
  }

  // 3. POST /products (Create)
  if (endpoint === '/products' && method === 'POST') {
    if (!['Admin', 'Seller'].includes(user.role)) {
      throw new ApiError({ status: 403, code: 'FORBIDDEN', message: 'Akses ditolak' });
    }

    const errors = validateMockInput(body, { requireAll: true });
    if (Object.keys(errors).length > 0) {
      throw new ApiError({ status: 422, code: 'VALIDATION_ERROR', message: 'Periksa input', fields: errors });
    }

    const cat = ALL_MOCK_CATEGORIES.find((c) => String(c.id) === String(body.category_id));
    if (!cat || cat.status !== 'active') {
      throw new ApiError({ status: 409, code: 'BUSINESS_RULE', message: 'Kategori tidak valid' });
    }

    const newId = products.length ? Math.max(...products.map((p) => Number(p.id) || 0)) + 1 : 1;
    const newProduct = {
      id: newId,
      name: body.name.trim(),
      sku: body.sku || `SPV-${String(newId).padStart(3, '0')}`,
      category_id: Number(body.category_id),
      price: Number(body.price),
      stock: Number(body.stock) || 0,
      description: body.description || '',
      status: body.status || 'draft',
      image_url: body.image_url || '',
      seller_id: user.id,
      created_at: new Date().toISOString(),
    };

    products.unshift(newProduct);
    saveMockData(products);
    return { data: newProduct, message: 'Produk berhasil dibuat' };
  }

  // 4. PATCH /products/:id (Update)
  if (detailMatch && method === 'PATCH') {
    const id = detailMatch[1];
    const index = products.findIndex((p) => String(p.id) === String(id));
    if (index === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Produk tidak ditemukan' });
    }

    const product = products[index];

    if (
      !['Admin', 'Seller'].includes(user.role) ||
      (user.role !== 'Admin' && Number(product.seller_id) !== Number(user.id))
    ) {
      throw new ApiError({ status: 403, code: 'FORBIDDEN', message: 'Bukan pemilik data' });
    }

    const errors = validateMockInput(body, { requireAll: false });
    if (Object.keys(errors).length > 0) {
      throw new ApiError({ status: 422, code: 'VALIDATION_ERROR', message: 'Periksa input', fields: errors });
    }

    if (body.category_id !== undefined) {
      const cat = ALL_MOCK_CATEGORIES.find((c) => String(c.id) === String(body.category_id));
      if (!cat || cat.status !== 'active') {
        throw new ApiError({ status: 409, code: 'BUSINESS_RULE', message: 'Kategori tidak valid' });
      }
    }

    if (body.status === 'active' && product.status === 'archived') {
      throw new ApiError({
        status: 409,
        code: 'CONFLICT',
        message: 'Produk terarsip tidak bisa diaktifkan',
      });
    }

    const updatable = ['name', 'sku', 'category_id', 'price', 'stock', 'description', 'status', 'image_url'];
    const updated = { ...product };
    updatable.forEach((field) => {
      if (body[field] !== undefined) {
        updated[field] =
          field === 'price' || field === 'stock' || field === 'category_id'
            ? Number(body[field])
            : body[field];
      }
    });

    products[index] = updated;
    saveMockData(products);
    return { data: updated, message: 'Produk diperbarui' };
  }

  // 5. DELETE /products/:id (Delete)
  if (detailMatch && method === 'DELETE') {
    const id = detailMatch[1];
    const index = products.findIndex((p) => String(p.id) === String(id));
    if (index === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Produk tidak ditemukan' });
    }

    const product = products[index];
    if (
      !['Admin', 'Seller'].includes(user.role) ||
      (user.role !== 'Admin' && Number(product.seller_id) !== Number(user.id))
    ) {
      throw new ApiError({ status: 403, code: 'FORBIDDEN', message: 'Bukan pemilik data' });
    }

    products.splice(index, 1);
    saveMockData(products);
    return { message: 'Produk berhasil dihapus' };
  }

  throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan' });
}

export async function apiRequest(endpoint, { method = 'GET', body, params, requireAuth = false, token: tokenOverride } = {}) {
  if (isMockMode() && !endpoint.startsWith('/orders') && !endpoint.startsWith('/auth') && !endpoint.startsWith('/stocks') && !endpoint.startsWith('/catalog')) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const res = handleMockRequest(endpoint, { method, body, params });
          resolve(res);
        } catch (err) {
          reject(err);
        }
      }, 150);
    });
  }

  const url = new URL(`${API_BASE_URL}${endpoint}`, window.location.origin);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        url.searchParams.set(key, String(value).trim());
      }
    });
  }

  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const token = tokenOverride || getAuthToken();
  if ((token || requireAuth) && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url.toString(), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Tidak dapat terhubung ke server Sportiva. Periksa koneksi jaringan atau server API.',
    });
  }

  if (response.status === 204) {
    return { data: null, message: 'Operasi berhasil dijalankan' };
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errObj = payload?.error || {};
    throw new ApiError({
      status: response.status,
      code: errObj.code || `HTTP_${response.status}`,
      message: errObj.message || getDefaultErrorMessage(response.status),
      fields: errObj.fields || null,
    });
  }

  return payload;
}

function getDefaultErrorMessage(status) {
  switch (status) {
    case 401:
      return 'Sesi belum terautentikasi atau token Bearer tidak valid.';
    case 403:
      return 'Akses ditolak. Anda tidak memiliki izin untuk aksi ini.';
    case 404:
      return 'Produk tidak ditemukan.';
    case 409:
      return 'Konflik aturan bisnis atau transisi status tidak diizinkan.';
    case 422:
      return 'Periksa kembali input form Anda.';
    default:
      return 'Gangguan server internal. Silakan coba beberapa saat lagi.';
  }
}

export const authApi = {
  getDemoTokens: () => apiRequest('/auth/demo-tokens', { method: 'GET' }),
  login: (email, password) =>
    apiRequest('/auth/login', { method: 'POST', body: { email, password } }),
  register: ({ name, email, phone, password }) =>
    apiRequest('/auth/register', { method: 'POST', body: { name, email, phone, password } }),
  me: () => apiRequest('/auth/me', { method: 'GET', requireAuth: true }),
};

export const SHARED_ORDERS_KEY = 'sportiva_shared_orders_v1';

export function loadSharedOfflineOrders() {
  try {
    const raw = localStorage.getItem(SHARED_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSharedOfflineOrders(orders) {
  try {
    localStorage.setItem(SHARED_ORDERS_KEY, JSON.stringify(Array.isArray(orders) ? orders : []));
  } catch {
    // Ignore storage error
  }
}

export const orderApi = {
  createOrder: (payload, customerToken) =>
    apiRequest('/orders', {
      method: 'POST',
      body: payload,
      requireAuth: true,
      token: customerToken,
    }),

  getMyOrders: (customerToken) =>
    apiRequest('/orders/my', {
      method: 'GET',
      requireAuth: true,
      token: customerToken,
    }),

  confirmPayment: (orderId, customerToken) =>
    apiRequest(`/orders/${encodeURIComponent(orderId)}/confirm-payment`, {
      method: 'POST',
      requireAuth: true,
      token: customerToken,
    }),

  getAdminOrders: () =>
    apiRequest('/orders', {
      method: 'GET',
      requireAuth: true,
    }),

  updateAdminOrderStatus: (orderId, payload) =>
    apiRequest(`/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: payload,
      requireAuth: true,
    }),
};

export const catalogApi = {
  getStorefrontCatalog: () =>
    apiRequest('/catalog', { method: 'GET' }),
};

export const stockApi = {
  getStocks: (storeCode = 'YGY-01') =>
    apiRequest('/stocks', {
      method: 'GET',
      params: storeCode ? { storeCode } : undefined,
      requireAuth: true,
    }),

  updateStock: (id, payload) =>
    apiRequest(`/stocks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
      requireAuth: true,
    }),
};

export const productApi = {
  getProducts: (queryParams = {}) =>
    apiRequest('/products', { method: 'GET', params: queryParams }),

  getProductById: (id) =>
    apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'GET' }),

  createProduct: (payload) =>
    apiRequest('/products', { method: 'POST', body: payload, requireAuth: true }),

  updateProduct: (id, payload) =>
    apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload, requireAuth: true }),

  deleteProduct: (id) =>
    apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'DELETE', requireAuth: true }),
};
