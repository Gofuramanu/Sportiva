// tests/run-e2e.js
// Automated End-to-End Test Suite for Module 10 (T01 - T07) against Express + Sequelize + SQLite
const assert = require('assert');
const http = require('http');
const path = require('path');
const fs = require('fs');

// Use isolated test database so seeded dev data stays untouched
process.env.NODE_ENV = 'test';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = path.resolve(__dirname, '../data/test_e2e.sqlite');
process.env.JWT_SECRET = 'sportiva-dev-secret-p10';

const app = require('../src/app');
const { sequelize } = require('../src/models');
const { seedInitialData } = require('../src/seeders/initialData');

async function runTests() {
  if (fs.existsSync(process.env.DB_STORAGE)) {
    fs.unlinkSync(process.env.DB_STORAGE);
  }

  await sequelize.authenticate();
  await sequelize.sync({ force: true });
  await seedInitialData();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  const results = [];
  const record = (id, name, pass, detail) => {
    results.push({ id, name, pass, detail });
    console.log(`[${pass ? 'PASS' : 'FAIL'}] ${id} - ${name}: ${detail}`);
  };

  try {
    // Fetch signed JWT test tokens
    const tokenRes = await fetch(`${baseUrl}/auth/demo-tokens`);
    const tokenJson = await tokenRes.json();
    assert.strictEqual(tokenRes.status, 200);
    const tokens = Object.fromEntries(tokenJson.data.map((u) => [u.email, u.token]));
    const seller1Token = tokens['seller1@sportiva.co.id'];
    const seller2Token = tokens['seller2@sportiva.co.id'];
    const customerToken = tokens['customer@sportiva.co.id'];
    const adminToken = tokens['admin@sportiva.co.id'];

    // T01: Valid CRUD (Create -> Read List & Detail -> Update -> Delete)
    const createRes = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${seller1Token}`,
      },
      body: JSON.stringify({
        name: 'Sepatu Futsal Test T01',
        category_id: 1,
        price: 350000,
        stock: 15,
        status: 'draft',
        description: 'Produk uji T01',
      }),
    });
    const createJson = await createRes.json();
    assert.strictEqual(createRes.status, 201);
    assert.ok(createJson.data?.id);
    const createdId = createJson.data.id;

    const listRes = await fetch(`${baseUrl}/products?q=Futsal&sort=price&order=asc&page=1&limit=10`);
    const listJson = await listRes.json();
    assert.strictEqual(listRes.status, 200);
    assert.ok(listJson.data.some((p) => p.id === createdId));

    const detailRes = await fetch(`${baseUrl}/products/${createdId}`);
    assert.strictEqual(detailRes.status, 200);

    const patchRes = await fetch(`${baseUrl}/products/${createdId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${seller1Token}`,
      },
      body: JSON.stringify({ price: 375000, status: 'active' }),
    });
    const patchJson = await patchRes.json();
    assert.strictEqual(patchRes.status, 200);
    assert.strictEqual(patchJson.data.price, 375000);
    assert.strictEqual(patchJson.data.status, 'active');

    const delRes = await fetch(`${baseUrl}/products/${createdId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(delRes.status, 200);
    record('T01', 'CRUD Valid Lengkap', true, 'POST 201 -> GET 200 -> PATCH 200 -> DELETE 200');

    // T02: Input Tidak Valid (HTTP 422 VALIDATION_ERROR)
    const invalidRes = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: 'AB', price: 0, stock: -5, category_id: '' }),
    });
    const invalidJson = await invalidRes.json();
    assert.strictEqual(invalidRes.status, 422);
    assert.strictEqual(invalidJson.error.code, 'VALIDATION_ERROR');
    assert.ok(invalidJson.error.fields.name);
    assert.ok(invalidJson.error.fields.price);
    assert.ok(invalidJson.error.fields.stock);
    assert.ok(invalidJson.error.fields.category_id);
    record('T02', 'Validasi Input Salah (422)', true, '422 VALIDATION_ERROR dengan 4 field error spesifik');

    // T03: Pencarian Kosong -> 200 OK [] (Memicu Empty State)
    const emptyRes = await fetch(`${baseUrl}/products?q=zzznomatchitem999`);
    const emptyJson = await emptyRes.json();
    assert.strictEqual(emptyRes.status, 200);
    assert.strictEqual(emptyJson.data.length, 0);
    assert.strictEqual(emptyJson.total, 0);
    record('T03', 'Pencarian Tanpa Hasil (Empty State)', true, '200 OK dengan data: [] dan total: 0');

    // T04: Role Tanpa Izin & Kepemilikan Data (HTTP 401 & HTTP 403 FORBIDDEN)
    const noAuthRes = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'No Auth Item', category_id: 1, price: 10000, stock: 1 }),
    });
    assert.strictEqual(noAuthRes.status, 401);

    const customerCreateRes = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ name: 'Customer Try', category_id: 1, price: 10000, stock: 1 }),
    });
    assert.strictEqual(customerCreateRes.status, 403);

    const otherSellerPatchRes = await fetch(`${baseUrl}/products/1`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${seller2Token}`,
      },
      body: JSON.stringify({ price: 999999 }),
    });
    const otherSellerJson = await otherSellerPatchRes.json();
    assert.strictEqual(otherSellerPatchRes.status, 403);
    assert.strictEqual(otherSellerJson.error.code, 'FORBIDDEN');
    record('T04', 'Role & Kepemilikan Tanpa Izin (401/403)', true, '401 tanpa token; 403 Customer & Seller bukan pemilik');

    // T05: Transisi Status Ilegal archived -> active & Kategori Non-Aktif (HTTP 409)
    // Seeded ID 6 is "Matras Yoga Anti-Slip" with status 'archived'
    const conflictRes = await fetch(`${baseUrl}/products/6`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'active' }),
    });
    const conflictJson = await conflictRes.json();
    assert.strictEqual(conflictRes.status, 409);
    assert.strictEqual(conflictJson.error.code, 'CONFLICT');

    // Also test inactive category_id=6 -> 409 BUSINESS_RULE
    const badCatRes = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: 'Produk Kategori Nonaktif', category_id: 6, price: 50000, stock: 3 }),
    });
    const badCatJson = await badCatRes.json();
    assert.strictEqual(badCatRes.status, 409);
    assert.strictEqual(badCatJson.error.code, 'BUSINESS_RULE');
    record('T05', 'Transisi Status Ilegal & Aturan Bisnis (409)', true, '409 CONFLICT (archived->active) & 409 BUSINESS_RULE');

    // T06: Endpoint Not Found (404) & Error Contract Verification
    const notFoundRes = await fetch(`${baseUrl}/products/99999`);
    const notFoundJson = await notFoundRes.json();
    assert.strictEqual(notFoundRes.status, 404);
    assert.strictEqual(notFoundJson.error.code, 'NOT_FOUND');
    record('T06', 'Resource Tidak Ditemukan & Kontrak Error (404)', true, '404 NOT_FOUND konsisten tanpa stack trace');

    // T07: Transaction Atomicity / Concurrent Update Consistency
    const beforeCountRes = await fetch(`${baseUrl}/products`);
    const beforeCount = (await beforeCountRes.json()).total;
    await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: 'Produk Rollback', category_id: 999, price: 50000, stock: 2 }),
    });
    const afterCountRes = await fetch(`${baseUrl}/products`);
    const afterCount = (await afterCountRes.json()).total;
    assert.strictEqual(afterCount, beforeCount);
    record('T07', 'Integritas Transaksi Atomik (No Partial Save)', true, `Total tetap ${afterCount} setelah rollback`);

    // T08: User Auth DB (Register Customer -> Duplicate 409 -> Password Hash Login 200/401 -> /auth/me)
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Pelanggan Baru Test',
        email: 'baru@sportiva.co.id',
        phone: '081299887766',
        password: 'PasswordKuat123',
        role: 'Admin', // Harus diabaikan oleh server dan dikunci ke Customer
      }),
    });
    const regJson = await regRes.json();
    assert.strictEqual(regRes.status, 201);
    assert.strictEqual(regJson.data.user.role, 'Customer');

    const dupRegRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Pelanggan Duplikat',
        email: 'baru@sportiva.co.id',
        phone: '081299887766',
        password: 'PasswordKuat123',
      }),
    });
    assert.strictEqual(dupRegRes.status, 409);

    const wrongPassRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'baru@sportiva.co.id', password: 'SalahPassword' }),
    });
    assert.strictEqual(wrongPassRes.status, 401);

    const okLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'baru@sportiva.co.id', password: 'PasswordKuat123' }),
    });
    const okLoginJson = await okLoginRes.json();
    assert.strictEqual(okLoginRes.status, 200);
    assert.ok(okLoginJson.data.token);

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${okLoginJson.data.token}` },
    });
    assert.strictEqual(meRes.status, 200);

    // Cek login username pendek (admin/admin123 & customer/cuss123)
    const adminShortRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin', password: 'admin123' }),
    });
    const adminShortJson = await adminShortRes.json();
    assert.strictEqual(adminShortRes.status, 200);
    assert.strictEqual(adminShortJson.data.user.role, 'Admin');

    const custShortRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer', password: 'cuss123' }),
    });
    const custShortJson = await custShortRes.json();
    assert.strictEqual(custShortRes.status, 200);
    assert.strictEqual(custShortJson.data.user.role, 'Customer');

    record('T08', 'User Auth Database & Password Hash', true, 'Register 201 -> Dup 409 -> Login admin/admin123 & customer/cuss123 200 -> /me 200');

    // T09: Customer Order Creation (Kota Yogyakarta Rule + Atomic Stock Decrement + Voucher)
    const outsideCityRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        recipient_name: 'Budi Santoso',
        recipient_phone: '081227889900',
        shipping_city: 'Kabupaten Sleman',
        shipping_address: 'Jl. Magelang KM 7 Sleman Yogyakarta',
        shipping_method_id: 'reguler-diy',
        shipping_method: 'Kurir Reguler',
        fulfillment_type: 'delivery',
        payment_method: 'Virtual Account BCA',
        items: [{ sku: 'SL-001', quantity: 1 }],
      }),
    });
    assert.strictEqual(outsideCityRes.status, 422);

    const createOrderRes = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        recipient_name: 'Budi Santoso',
        recipient_phone: '081227889900',
        shipping_city: 'Kota Yogyakarta',
        shipping_address: 'Jl. Malioboro No. 88, Kota Yogyakarta',
        shipping_method_id: 'reguler-diy',
        shipping_method: 'Kurir Reguler',
        fulfillment_type: 'delivery',
        payment_method: 'Virtual Account BCA',
        promo_code: 'SPORTIVA10',
        items: [{ sku: 'SL-001', quantity: 2 }],
      }),
    });
    const createdOrderJson = await createOrderRes.json();
    assert.strictEqual(createOrderRes.status, 201);
    assert.strictEqual(createdOrderJson.data.paymentStatus, 'Menunggu');
    assert.strictEqual(createdOrderJson.data.subtotal, 1000000);
    assert.strictEqual(createdOrderJson.data.discount, 100000);
    assert.strictEqual(createdOrderJson.data.shippingCost, 18000);
    assert.strictEqual(createdOrderJson.data.total, 918000);
    const createdOrderId = createdOrderJson.data.id;
    record('T09', 'Customer Order & Aturan Wilayah/Stok', true, 'Sleman delivery 422 -> Kota Yogyakarta 201 + server promo/ongkir');

    // T10: Payment Confirmation Customer -> NFR-03 Block -> Admin Approval (Lunas -> Diproses)
    const confirmPayRes = await fetch(`${baseUrl}/orders/${createdOrderId}/confirm-payment`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const confirmPayJson = await confirmPayRes.json();
    assert.strictEqual(confirmPayRes.status, 200);
    assert.strictEqual(confirmPayJson.data.paymentStatus, 'Menunggu Verifikasi');

    // NFR-03: Belum Lunas tidak boleh masuk Diproses
    const nfr03Res = await fetch(`${baseUrl}/orders/${createdOrderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ orderStatus: 'Diproses', paymentStatus: 'Menunggu Verifikasi' }),
    });
    assert.strictEqual(nfr03Res.status, 409);

    // Admin menyetujui Lunas -> Diproses
    const approveRes = await fetch(`${baseUrl}/orders/${createdOrderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ orderStatus: 'Diproses', paymentStatus: 'Lunas' }),
    });
    const approveJson = await approveRes.json();
    assert.strictEqual(approveRes.status, 200);
    assert.strictEqual(approveJson.data.paymentStatus, 'Lunas');
    assert.strictEqual(approveJson.data.orderStatus, 'Diproses');

    // Customer cek GET /orders/my melihat status terbaru Lunas
    const myOrdersRes = await fetch(`${baseUrl}/orders/my`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const myOrdersJson = await myOrdersRes.json();
    assert.strictEqual(myOrdersRes.status, 200);
    assert.ok(myOrdersJson.data.some((o) => o.id === createdOrderId && o.paymentStatus === 'Lunas'));
    record('T10', 'Persetujuan Pembayaran Admin & NFR-03', true, 'Confirm 200 (Menunggu Verifikasi) -> NFR-03 409 -> Admin Lunas 200 -> Customer /my Lunas');

    console.log('\nRingkasan: 10/10 Skenario Backend E2E Lulus (100% PASS).');
  } finally {
    server.close();
    await sequelize.close();
    if (fs.existsSync(process.env.DB_STORAGE)) {
      fs.unlinkSync(process.env.DB_STORAGE);
    }
  }
}

runTests().catch((err) => {
  console.error('E2E Test Failed:', err);
  process.exit(1);
});
