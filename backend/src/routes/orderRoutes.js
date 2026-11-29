// src/routes/orderRoutes.js
const express = require('express');
const crypto = require('crypto');
const {
  sequelize,
  Order,
  OrderItem,
  Payment,
  Product,
  Store,
  StoreStock,
  Voucher,
  User,
} = require('../models');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

const SHIPPING_COST_MAP = {
  'reguler-diy': 18000,
  'sameday-diy': 28000,
  'instant-diy': 42000,
  'pickup-malioboro': 0,
  'pickup-gondokusuman': 0,
  'pickup-sleman': 0,
};

const STORE_CODE_BY_SHIPPING_ID = {
  'pickup-malioboro': 'YGY-01',
  'pickup-gondokusuman': 'YGY-01',
  'pickup-sleman': 'YGY-03',
};

const ORDER_STATUS_TRANSITIONS = {
  Menunggu: ['Diproses', 'Dibatalkan'],
  Diproses: ['Dikirim', 'Siap Diambil', 'Dibatalkan'],
  Dikirim: ['Selesai'],
  'Siap Diambil': ['Selesai', 'Dibatalkan'],
  Selesai: [],
  Dibatalkan: [],
};

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function serializeOrder(orderInstance) {
  const plain = orderInstance.toJSON ? orderInstance.toJSON() : orderInstance;
  const latestPayment =
    Array.isArray(plain.payments) && plain.payments.length > 0
      ? plain.payments[plain.payments.length - 1]
      : null;

  return {
    id: plain.id,
    orderNumber: plain.order_number,
    date: new Date(plain.created_at || Date.now()).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    createdAt: plain.created_at,
    expiresAt: plain.expires_at,
    customerName: plain.recipient_name || plain.user?.name || 'Pelanggan Sportiva',
    customerEmail: plain.user?.email || '',
    customerPhone: plain.recipient_phone,
    initials: getInitials(plain.recipient_name || plain.user?.name || ''),
    city: plain.shipping_city,
    address: plain.shipping_address,
    notes: plain.notes || '',
    fulfillment: plain.fulfillment_type,
    shippingMethodName: plain.shipping_method,
    subtotal: Number(plain.subtotal || 0),
    shippingCost: Number(plain.shipping_cost || 0),
    promoCode: plain.promo_code || '',
    discount: Number(plain.discount_amount || 0),
    total: Number(plain.total_amount || 0),
    orderStatus: plain.order_status,
    paymentStatus: latestPayment?.payment_status || 'Menunggu',
    paymentMethod: latestPayment?.payment_method || '-',
    paymentReference: latestPayment?.payment_reference || '',
    courier: plain.courier || (plain.fulfillment_type === 'pickup' ? plain.shipping_method : 'Kurir Sportiva DIY'),
    trackingNumber: plain.tracking_number || '',
    storeName: plain.store?.name || 'Sportiva Store Malioboro',
    storeAddress: plain.store?.address || '',
    items: (plain.items || []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      sku: item.sku_snapshot,
      name: item.product_name_snapshot,
      size: item.size || '',
      color: item.color || '',
      qty: Number(item.quantity || 1),
      quantity: Number(item.quantity || 1),
      price: Number(item.unit_price || 0),
      subtotal: Number(item.subtotal || 0),
    })),
  };
}

function buildOrderInclude() {
  return [
    { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] },
    { model: Store, as: 'store', attributes: ['id', 'code', 'name', 'address', 'city'] },
    { model: OrderItem, as: 'items' },
    { model: Payment, as: 'payments' },
  ];
}

// Customer: Buat pesanan baru secara atomik dengan kalkulasi harga & voucher di server
router.post('/', authenticate, async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const body = req.body || {};
    const itemsInput = Array.isArray(body.items) ? body.items : [];
    const recipientName = String(body.recipient_name || body.recipientName || '').trim();
    const recipientPhone = String(body.recipient_phone || body.phone || '').trim();
    const shippingCity = String(body.shipping_city || body.city || '').trim();
    const shippingAddress = String(body.shipping_address || body.address || '').trim();
    const shippingMethodId = String(body.shipping_method_id || body.shippingMethodId || 'pickup-malioboro').trim();
    const shippingMethodName = String(body.shipping_method || body.shippingMethod || 'Pickup Gerai Sportiva').trim();
    const fulfillmentType =
      body.fulfillment_type === 'pickup' || shippingMethodId.startsWith('pickup')
        ? 'pickup'
        : 'delivery';
    const paymentMethod = String(body.payment_method || body.paymentMethod || 'Virtual Account BCA').trim();
    const promoCode = String(body.promo_code || body.promoCode || '').trim().toUpperCase();
    const notes = String(body.notes || '').trim();

    const fields = {};
    if (itemsInput.length === 0) fields.items = 'Keranjang belanja tidak boleh kosong.';
    if (recipientName.length < 3) fields.recipient_name = 'Nama penerima minimal 3 karakter.';
    if (recipientPhone.replace(/\D/g, '').length < 10) fields.recipient_phone = 'Nomor telepon minimal 10 digit.';
    if (!shippingCity) fields.shipping_city = 'Kota pengiriman wajib diisi.';
    if (shippingAddress.length < 10) fields.shipping_address = 'Alamat lengkap minimal 10 karakter.';

    if (Object.keys(fields).length > 0) {
      await t.rollback();
      return res.status(422).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Data checkout tidak lengkap atau tidak valid.',
          fields,
        },
      });
    }

    if (fulfillmentType === 'delivery' && shippingCity !== 'Kota Yogyakarta') {
      await t.rollback();
      return res.status(422).json({
        error: {
          code: 'BUSINESS_RULE',
          message:
            'Pengiriman kurir hanya tersedia untuk wilayah Kota Yogyakarta. Silakan pilih Ambil di Toko (Pickup).',
          fields: { shipping_city: 'Hanya Kota Yogyakarta yang mendukung kurir delivery' },
        },
      });
    }

    let computedSubtotal = 0;
    const preparedItems = [];

    for (const rawItem of itemsInput) {
      const qty = Math.max(1, parseInt(rawItem.quantity || rawItem.qty || 1, 10));
      let product = null;
      if (rawItem.sku) {
        product = await Product.findOne({ where: { sku: String(rawItem.sku).trim() }, transaction: t });
      }
      if (!product && Number.isInteger(Number(rawItem.product_id || rawItem.id))) {
        product = await Product.findByPk(Number(rawItem.product_id || rawItem.id), { transaction: t });
      }

      if (!product || product.status !== 'active') {
        await t.rollback();
        return res.status(409).json({
          error: {
            code: 'PRODUCT_UNAVAILABLE',
            message: `Produk "${rawItem.name || rawItem.sku || 'item'}" sudah tidak aktif atau tidak tersedia.`,
          },
        });
      }

      if (Number(product.stock) < qty) {
        await t.rollback();
        return res.status(409).json({
          error: {
            code: 'INSUFFICIENT_STOCK',
            message: `Stok "${product.name}" tidak mencukupi (tersisa ${product.stock}).`,
          },
        });
      }

      // Potong stok global secara atomik
      const [affectedRows] = await Product.update(
        { stock: sequelize.literal(`stock - ${qty}`) },
        {
          where: {
            id: product.id,
            stock: { [require('sequelize').Op.gte]: qty },
          },
          transaction: t,
        }
      );

      if (affectedRows === 0) {
        await t.rollback();
        return res.status(409).json({
          error: {
            code: 'INSUFFICIENT_STOCK',
            message: `Stok "${product.name}" baru saja habis. Silakan muat ulang keranjang.`,
          },
        });
      }

      const unitPrice = Number(product.price);
      const lineSubtotal = unitPrice * qty;
      computedSubtotal += lineSubtotal;

      preparedItems.push({
        product_id: product.id,
        product_name_snapshot: product.name,
        sku_snapshot: product.sku || `PRD-${product.id}`,
        size: String(rawItem.size || rawItem.selectedSize || ''),
        color: String(rawItem.color || rawItem.selectedColor || ''),
        unit_price: unitPrice,
        quantity: qty,
        subtotal: lineSubtotal,
      });
    }

    // Validasi & kalkulasi ongkir di server
    const shippingCost =
      fulfillmentType === 'pickup'
        ? 0
        : SHIPPING_COST_MAP[shippingMethodId] ?? 18000;

    // Validasi voucher di server
    let discountAmount = 0;
    let appliedPromoCode = '';
    if (promoCode) {
      const voucher = await Voucher.findOne({
        where: { code: promoCode, is_active: true },
        transaction: t,
      });
      if (voucher && computedSubtotal >= Number(voucher.min_subtotal || 0)) {
        if (!voucher.city_restriction || voucher.city_restriction === shippingCity) {
          appliedPromoCode = voucher.code;
          if (voucher.discount_type === 'percentage') {
            const rawDisc = Math.round((computedSubtotal * Number(voucher.discount_value)) / 100);
            discountAmount = voucher.max_discount
              ? Math.min(rawDisc, Number(voucher.max_discount))
              : rawDisc;
          } else if (voucher.discount_type === 'shipping') {
            discountAmount = Math.min(Number(voucher.discount_value), shippingCost || Number(voucher.discount_value));
          } else {
            discountAmount = Number(voucher.discount_value);
          }
        }
      }
    }

    // Resolve cabang store
    let store = null;
    const storeCode = STORE_CODE_BY_SHIPPING_ID[shippingMethodId] || 'YGY-01';
    store = await Store.findOne({ where: { code: storeCode }, transaction: t });

    // Kurangi stok cabang bila tercatat
    if (store) {
      for (const item of preparedItems) {
        const branchStock = await StoreStock.findOne({
          where: { store_id: store.id, product_id: item.product_id },
          transaction: t,
        });
        if (branchStock && branchStock.stock >= item.quantity) {
          await branchStock.update({ stock: branchStock.stock - item.quantity }, { transaction: t });
        }
      }
    }

    const totalAmount = Math.max(0, computedSubtotal + shippingCost - discountAmount);
    const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const orderNumber = `SPV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomSuffix}`;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const createdOrder = await Order.create(
      {
        order_number: orderNumber,
        user_id: req.user.id,
        store_id: store ? store.id : null,
        fulfillment_type: fulfillmentType,
        shipping_method: shippingMethodName,
        shipping_cost: shippingCost,
        promo_code: appliedPromoCode,
        discount_amount: discountAmount,
        subtotal: computedSubtotal,
        total_amount: totalAmount,
        recipient_name: recipientName,
        recipient_phone: recipientPhone,
        shipping_city: shippingCity,
        shipping_address: shippingAddress,
        notes,
        order_status: 'Menunggu',
        courier: fulfillmentType === 'pickup' ? shippingMethodName : shippingMethodName,
        tracking_number: '',
        expires_at: expiresAt,
      },
      { transaction: t }
    );

    await OrderItem.bulkCreate(
      preparedItems.map((it) => ({ ...it, order_id: createdOrder.id })),
      { transaction: t }
    );

    const payRef = `PAY-${orderNumber}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    await Payment.create(
      {
        order_id: createdOrder.id,
        payment_reference: payRef,
        payment_method: paymentMethod,
        amount: totalAmount,
        payment_status: 'Menunggu',
      },
      { transaction: t }
    );

    await t.commit();

    const fullOrder = await Order.findByPk(createdOrder.id, { include: buildOrderInclude() });
    return res.status(201).json({
      data: serializeOrder(fullOrder),
      message: 'Pesanan berhasil dibuat. Menunggu pembayaran & verifikasi Admin Toko.',
    });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
});

// Customer: Daftar riwayat pesanan milik sendiri
router.get('/my', authenticate, async (req, res, next) => {
  try {
    const rows = await Order.findAll({
      where: { user_id: req.user.id },
      include: buildOrderInclude(),
      order: [['created_at', 'DESC']],
    });

    return res.status(200).json({
      data: rows.map(serializeOrder),
      message: 'Riwayat pesanan pelanggan berhasil dimuat',
    });
  } catch (err) {
    return next(err);
  }
});

// Customer: Konfirmasi telah membayar (ubah Menunggu -> Menunggu Verifikasi, TIDAK langsung Lunas)
router.post('/:id/confirm-payment', authenticate, async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(req.params.id, {
      include: buildOrderInclude(),
      transaction: t,
    });

    if (!order) {
      await t.rollback();
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Pesanan tidak ditemukan.' },
      });
    }

    if (Number(order.user_id) !== Number(req.user.id)) {
      await t.rollback();
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Anda tidak berhak mengonfirmasi pesanan ini.' },
      });
    }

    const latestPayment =
      order.payments && order.payments.length > 0
        ? order.payments[order.payments.length - 1]
        : null;

    if (!latestPayment) {
      await t.rollback();
      return res.status(409).json({
        error: { code: 'CONFLICT', message: 'Data pembayaran tidak ditemukan untuk pesanan ini.' },
      });
    }

    if (latestPayment.payment_status === 'Lunas') {
      await t.rollback();
      return res.status(200).json({
        data: serializeOrder(order),
        message: 'Pembayaran sudah berstatus Lunas.',
      });
    }

    if (['Gagal', 'Kedaluwarsa'].includes(latestPayment.payment_status) || order.order_status === 'Dibatalkan') {
      await t.rollback();
      return res.status(409).json({
        error: { code: 'CONFLICT', message: 'Pesanan yang gagal/dibatalkan tidak dapat dikonfirmasi lagi.' },
      });
    }

    await latestPayment.update({ payment_status: 'Menunggu Verifikasi' }, { transaction: t });
    await t.commit();

    const updated = await Order.findByPk(order.id, { include: buildOrderInclude() });
    return res.status(200).json({
      data: serializeOrder(updated),
      message: 'Konfirmasi pembayaran dikirim. Menunggu persetujuan Admin Toko Sportiva.',
    });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
});

// Admin & Seller: Daftar semua pesanan untuk Backoffice P-A04
router.get('/', authenticate, authorizeRoles('Admin', 'Seller'), async (req, res, next) => {
  try {
    const rows = await Order.findAll({
      include: buildOrderInclude(),
      order: [['created_at', 'DESC']],
    });

    return res.status(200).json({
      data: rows.map(serializeOrder),
      message: 'Daftar pesanan admin berhasil dimuat',
    });
  } catch (err) {
    return next(err);
  }
});

// Admin & Seller: Persetujuan pembayaran (Lunas) & pembaruan status pesanan (NFR-03 & UC-12 E1)
router.patch('/:id/status', authenticate, authorizeRoles('Admin', 'Seller'), async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(req.params.id, {
      include: buildOrderInclude(),
      transaction: t,
    });

    if (!order) {
      await t.rollback();
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Pesanan tidak ditemukan.' },
      });
    }

    const body = req.body || {};
    const latestPayment =
      order.payments && order.payments.length > 0
        ? order.payments[order.payments.length - 1]
        : null;

    const currentOrderStatus = order.order_status;
    const nextOrderStatus = String(body.orderStatus || body.order_status || currentOrderStatus);
    const currentPayStatus = latestPayment?.payment_status || 'Menunggu';
    const nextPayStatus = String(body.paymentStatus || body.payment_status || currentPayStatus);
    const nextCourier = String(body.courier ?? order.courier ?? '').trim();
    const isPickup = order.fulfillment_type === 'pickup';
    const nextTracking = isPickup
      ? ''
      : String(body.trackingNumber ?? body.tracking_number ?? order.tracking_number ?? '').trim();

    // Cek aturan UC-12 E1: Transisi status pesanan sah
    if (nextOrderStatus !== currentOrderStatus) {
      let allowed = ORDER_STATUS_TRANSITIONS[currentOrderStatus] || [];
      if (currentOrderStatus === 'Diproses') {
        allowed = isPickup ? ['Siap Diambil', 'Dibatalkan'] : ['Dikirim', 'Dibatalkan'];
      }
      if (!allowed.includes(nextOrderStatus)) {
        await t.rollback();
        return res.status(409).json({
          error: {
            code: 'CONFLICT',
            message: `Transisi status tidak valid (UC-12 E1): "${currentOrderStatus}" tidak dapat diubah ke "${nextOrderStatus}".`,
          },
        });
      }
    }

    // Cek aturan NFR-03: Pesanan belum Lunas tidak boleh masuk Diproses/Dikirim/Siap Diambil/Selesai
    if (
      nextPayStatus !== 'Lunas' &&
      ['Diproses', 'Dikirim', 'Siap Diambil', 'Selesai'].includes(nextOrderStatus)
    ) {
      await t.rollback();
      return res.status(409).json({
        error: {
          code: 'BUSINESS_RULE',
          message: `Pembayaran belum lunas (NFR-03): status "${nextPayStatus}" tidak diizinkan masuk ke tahap "${nextOrderStatus}".`,
        },
      });
    }

    // Delivery status Dikirim wajib memiliki resi
    if (!isPickup && nextOrderStatus === 'Dikirim' && !nextTracking) {
      await t.rollback();
      return res.status(422).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Nomor resi pengiriman wajib diisi saat mengubah status menjadi Dikirim.',
          fields: { trackingNumber: 'Nomor resi wajib diisi' },
        },
      });
    }

    if (latestPayment && nextPayStatus !== currentPayStatus) {
      await latestPayment.update(
        {
          payment_status: nextPayStatus,
          verified_by: nextPayStatus === 'Lunas' ? req.user.id : latestPayment.verified_by,
          paid_at: nextPayStatus === 'Lunas' ? new Date() : latestPayment.paid_at,
        },
        { transaction: t }
      );
    }

    await order.update(
      {
        order_status: nextOrderStatus,
        courier: nextCourier,
        tracking_number: nextTracking,
      },
      { transaction: t }
    );

    await t.commit();

    const updated = await Order.findByPk(order.id, { include: buildOrderInclude() });
    return res.status(200).json({
      data: serializeOrder(updated),
      message: `Pesanan ${updated.order_number} berhasil diperbarui.`,
    });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
});

module.exports = router;
