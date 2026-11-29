// mockBackend.js
// Standalone Zero-Dependency Node.js HTTP Backend Fallback for Sportiva Catalog (Module 10)
// Implements full CRUD, HS256 JWT RBAC (401/403), Validation (422), Business Rules (409), and CORS.

const http = require('http');
const url = require('url');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'sportiva-dev-secret-p10';

const CATEGORIES = [
  { id: 1, name: 'Sepatu', status: 'active' },
  { id: 2, name: 'Alat Olahraga', status: 'active' },
  { id: 3, name: 'Pakaian', status: 'active' },
  { id: 4, name: 'Raket & Badminton', status: 'active' },
  { id: 5, name: 'Aksesoris & Gym', status: 'active' },
  { id: 6, name: 'Arsip Lama', status: 'inactive' },
];

const TEST_USERS = [
  { id: 1, email: 'admin@sportiva.co.id', name: 'Admin Sportiva', role: 'Admin' },
  { id: 1, email: 'seller1@sportiva.co.id', name: 'Seller Pemilik (ID 1)', role: 'Seller' },
  { id: 2, email: 'seller2@sportiva.co.id', name: 'Seller Lain (ID 2)', role: 'Seller' },
  { id: 3, email: 'customer@sportiva.co.id', name: 'Customer Umum', role: 'Customer' },
];

let products = [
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

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  return Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64').toString('utf8');
}

function signJwt(payload) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + 86400;
  const body = base64UrlEncode(JSON.stringify({ ...payload, exp }));
  const sig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${sig}`;
}

function verifyJwt(token) {
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  if (sig !== expectedSig) return null;
  try {
    const decoded = JSON.parse(base64UrlDecode(body));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAuth(req, res) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    sendJson(res, 401, {
      error: { code: 'UNAUTHORIZED', message: 'Token autentikasi tidak ditemukan' },
    });
    return null;
  }
  const token = header.slice(7).trim();
  const user = verifyJwt(token);
  if (!user) {
    sendJson(res, 401, {
      error: { code: 'UNAUTHORIZED', message: 'Token JWT tidak valid atau kedaluwarsa' },
    });
    return null;
  }
  return user;
}

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(payload));
};

const attachCategory = (product) => ({
  ...product,
  category: CATEGORIES.find((c) => Number(c.id) === Number(product.category_id)) || null,
});

function validateInput(body, { requireAll = true } = {}) {
  const errors = {};
  const { name, category_id, price, stock, status } = body || {};

  if (requireAll || name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 3) {
      errors.name = 'Nama minimal 3 karakter';
    }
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
    const numCat = Number(category_id);
    if (!category_id || Number.isNaN(numCat) || numCat <= 0) {
      errors.category_id = 'Kategori wajib diisi';
    }
  }
  if (status !== undefined && !['active', 'draft', 'archived'].includes(status)) {
    errors.status = 'Status harus bernilai active, draft, atau archived';
  }
  return errors;
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  let bodyData = '';
  req.on('data', (chunk) => {
    bodyData += chunk;
  });

  req.on('end', () => {
    let body = {};
    if (bodyData) {
      try {
        body = JSON.parse(bodyData);
      } catch {
        return sendJson(res, 400, {
          error: { code: 'BAD_REQUEST', message: 'Format JSON tidak valid' },
        });
      }
    }

    if (pathname === '/api/v1/health' && req.method === 'GET') {
      return sendJson(res, 200, {
        data: { status: 'ok', service: 'sportiva-mock-backend' },
        message: 'Mock Backend berjalan normal',
      });
    }

    if (pathname === '/api/v1/auth/demo-tokens' && req.method === 'GET') {
      return sendJson(res, 200, {
        data: TEST_USERS.map((u) => ({ ...u, token: signJwt(u) })),
        message: 'Token pengujian RBAC tersedia',
      });
    }

    if (pathname === '/api/v1/auth/login' && req.method === 'POST') {
      const user = TEST_USERS.find((u) => u.email === body.email);
      if (!user) {
        return sendJson(res, 401, {
          error: { code: 'UNAUTHORIZED', message: 'Kredensial tidak valid' },
        });
      }
      return sendJson(res, 200, {
        data: { user, token: signJwt(user) },
        message: 'Login berhasil',
      });
    }

    // 1. GET /api/v1/products
    if (pathname === '/api/v1/products' && req.method === 'GET') {
      let filtered = [...products];
      const q = query.q ? String(query.q).trim().toLowerCase() : null;
      const category = query.category;
      const status = query.status;
      const sort = ['created_at', 'price', 'name'].includes(query.sort) ? query.sort : 'created_at';
      const order = String(query.order || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';
      const page = parseInt(query.page || '1', 10);
      const limit = parseInt(query.limit || '10', 10);

      if (Number.isNaN(page) || page <= 0 || Number.isNaN(limit) || limit <= 0) {
        return sendJson(res, 400, {
          error: { code: 'BAD_REQUEST', message: 'Parameter page/limit harus integer positif' },
        });
      }

      if (q) {
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q)
        );
      }

      if (category) {
        filtered = filtered.filter((p) => String(p.category_id) === String(category));
      }

      if (status) {
        filtered = filtered.filter((p) => p.status === status);
      }

      filtered.sort((a, b) => {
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

      const total = filtered.length;
      const offset = (page - 1) * limit;
      const paginated = filtered.slice(offset, offset + limit).map(attachCategory);

      return sendJson(res, 200, {
        data: paginated,
        total,
        page,
        limit,
      });
    }

    // 2. GET /api/v1/products/:id
    const detailMatch = pathname.match(/^\/api\/v1\/products\/([^/]+)$/);
    if (detailMatch && req.method === 'GET') {
      const id = parseInt(detailMatch[1], 10);
      if (Number.isNaN(id) || id <= 0) {
        return sendJson(res, 400, {
          error: { code: 'BAD_REQUEST', message: 'ID produk harus berupa integer positif' },
        });
      }
      const found = products.find((p) => Number(p.id) === id);
      if (!found) {
        return sendJson(res, 404, {
          error: { code: 'NOT_FOUND', message: 'Produk tidak ditemukan' },
        });
      }
      return sendJson(res, 200, { data: attachCategory(found) });
    }

    // 3. POST /api/v1/products
    if (pathname === '/api/v1/products' && req.method === 'POST') {
      const user = requireAuth(req, res);
      if (!user) return;

      if (!['Admin', 'Seller'].includes(user.role)) {
        return sendJson(res, 403, {
          error: { code: 'FORBIDDEN', message: 'Akses ditolak' },
        });
      }

      const errors = validateInput(body, { requireAll: true });
      if (Object.keys(errors).length > 0) {
        return sendJson(res, 422, {
          error: { code: 'VALIDATION_ERROR', message: 'Periksa input', fields: errors },
        });
      }

      const cat = CATEGORIES.find((c) => Number(c.id) === Number(body.category_id));
      if (!cat || cat.status !== 'active') {
        return sendJson(res, 409, {
          error: { code: 'BUSINESS_RULE', message: 'Kategori tidak valid' },
        });
      }

      const newId = products.length ? Math.max(...products.map((p) => Number(p.id) || 0)) + 1 : 1;
      const newProduct = {
        id: newId,
        name: body.name.trim(),
        sku: body.sku ? String(body.sku).trim() : `SPV-${String(newId).padStart(3, '0')}`,
        category_id: Number(body.category_id),
        price: Number(body.price),
        stock: body.stock !== undefined && body.stock !== '' ? Number(body.stock) : 0,
        description: body.description ? String(body.description).trim() : '',
        status: body.status || 'draft',
        image_url: body.image_url ? String(body.image_url).trim() : '',
        seller_id: user.id,
        created_at: new Date().toISOString(),
      };

      products.unshift(newProduct);
      return sendJson(res, 201, {
        data: attachCategory(newProduct),
        message: 'Produk berhasil dibuat',
      });
    }

    // 4. PATCH /api/v1/products/:id
    if (detailMatch && req.method === 'PATCH') {
      const user = requireAuth(req, res);
      if (!user) return;

      const id = parseInt(detailMatch[1], 10);
      const index = products.findIndex((p) => Number(p.id) === id);
      if (index === -1) {
        return sendJson(res, 404, {
          error: { code: 'NOT_FOUND', message: 'Produk tidak ditemukan' },
        });
      }

      const product = products[index];

      if (
        !['Admin', 'Seller'].includes(user.role) ||
        (user.role !== 'Admin' && Number(product.seller_id) !== Number(user.id))
      ) {
        return sendJson(res, 403, {
          error: { code: 'FORBIDDEN', message: 'Bukan pemilik data' },
        });
      }

      const errors = validateInput(body, { requireAll: false });
      if (Object.keys(errors).length > 0) {
        return sendJson(res, 422, {
          error: { code: 'VALIDATION_ERROR', message: 'Periksa input', fields: errors },
        });
      }

      if (body.category_id !== undefined) {
        const cat = CATEGORIES.find((c) => Number(c.id) === Number(body.category_id));
        if (!cat || cat.status !== 'active') {
          return sendJson(res, 409, {
            error: { code: 'BUSINESS_RULE', message: 'Kategori tidak valid' },
          });
        }
      }

      if (body.status === 'active' && product.status === 'archived') {
        return sendJson(res, 409, {
          error: { code: 'CONFLICT', message: 'Produk terarsip tidak bisa diaktifkan' },
        });
      }

      const updatable = ['name', 'sku', 'category_id', 'price', 'stock', 'description', 'status', 'image_url'];
      const updated = { ...product };
      updatable.forEach((field) => {
        if (body[field] !== undefined) {
          if (field === 'price' || field === 'stock' || field === 'category_id') {
            updated[field] = Number(body[field]);
          } else if (typeof body[field] === 'string') {
            updated[field] = body[field].trim();
          } else {
            updated[field] = body[field];
          }
        }
      });

      products[index] = updated;
      return sendJson(res, 200, {
        data: attachCategory(updated),
        message: 'Produk diperbarui',
      });
    }

    // 5. DELETE /api/v1/products/:id
    if (detailMatch && req.method === 'DELETE') {
      const user = requireAuth(req, res);
      if (!user) return;

      const id = parseInt(detailMatch[1], 10);
      const index = products.findIndex((p) => Number(p.id) === id);
      if (index === -1) {
        return sendJson(res, 404, {
          error: { code: 'NOT_FOUND', message: 'Produk tidak ditemukan' },
        });
      }

      const product = products[index];
      if (
        !['Admin', 'Seller'].includes(user.role) ||
        (user.role !== 'Admin' && Number(product.seller_id) !== Number(user.id))
      ) {
        return sendJson(res, 403, {
          error: { code: 'FORBIDDEN', message: 'Bukan pemilik data' },
        });
      }

      products.splice(index, 1);
      return sendJson(res, 200, {
        message: 'Produk berhasil dihapus',
      });
    }

    return sendJson(res, 404, {
      error: { code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan' },
    });
  });
});

server.listen(PORT, () => {
  console.log(`Sportiva Mock Backend (Port ${PORT}) aktif di http://localhost:${PORT}/api/v1/products`);
});
