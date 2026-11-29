// src/routes/catalogRoutes.js
const express = require('express');
const { Product, Category, Store, StoreStock, Voucher } = require('../models');

const router = express.Router();

// Public Endpoint: Katalog Storefront + Cabang Toko DIY + Promo Aktif dari SQLite
router.get('/', async (req, res, next) => {
  try {
    const [products, stores, vouchers] = await Promise.all([
      Product.findAll({
        where: { status: 'active' },
        include: [
          { model: Category, as: 'category', attributes: ['id', 'name', 'status'] },
          {
            model: StoreStock,
            as: 'storeStocks',
            include: [{ model: Store, as: 'store', attributes: ['id', 'code', 'name', 'city'] }],
          },
        ],
        order: [['id', 'ASC']],
      }),
      Store.findAll({
        where: { is_active: true },
        order: [['id', 'ASC']],
      }),
      Voucher.findAll({
        where: { is_active: true },
        order: [['id', 'ASC']],
      }),
    ]);

    return res.status(200).json({
      data: {
        products: products.map((p) => {
          const plain = p.toJSON();
          return {
            id: plain.id,
            sku: plain.sku,
            name: plain.name,
            category: plain.category?.name || 'Olahraga',
            price: Number(plain.price || 0),
            stock: Number(plain.stock || 0),
            description: plain.description || '',
            imageUrl: plain.image_url || '',
            storeStocks: (plain.storeStocks || []).map((ss) => ({
              storeId: ss.store_id,
              storeCode: ss.store?.code || '',
              storeName: ss.store?.name || '',
              stock: Number(ss.stock || 0),
            })),
          };
        }),
        stores: stores.map((s) => ({
          id: s.id,
          code: s.code,
          name: s.name,
          city: s.city,
          address: s.address,
          openHours: s.open_hours,
          phone: s.phone,
          isPrimaryZone: Boolean(s.is_primary_zone),
        })),
        vouchers: vouchers.map((v) => ({
          code: v.code,
          title: v.title,
          discountType: v.discount_type,
          discountValue: Number(v.discount_value || 0),
          maxDiscount: v.max_discount ? Number(v.max_discount) : null,
          minSubtotal: Number(v.min_subtotal || 0),
          cityRestriction: v.city_restriction || '',
        })),
      },
      message: 'Katalog storefront berhasil dimuat dari database',
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
