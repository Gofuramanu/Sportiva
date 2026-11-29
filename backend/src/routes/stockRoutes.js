// src/routes/stockRoutes.js
const express = require('express');
const { sequelize, StoreStock, Store, Product, Category } = require('../models');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

function formatUpdatedDate(dateVal) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateVal || Date.now()));
}

function serializeStockRow(row) {
  const plain = row.toJSON ? row.toJSON() : row;
  return {
    id: plain.id,
    productId: plain.product_id,
    storeId: plain.store_id,
    warehouseId: plain.store?.code || 'YGY-01',
    warehouseName: plain.store?.name || 'Sportiva Store',
    name: plain.product?.name || 'Produk',
    subtitle: plain.product?.description || '',
    sku: plain.product?.sku || `PRD-${plain.product_id}`,
    category: plain.product?.category?.name || 'Umum',
    stock: Number(plain.stock || 0),
    minStock: Number(plain.min_stock ?? 10),
    updatedAt: formatUpdatedDate(plain.updated_at),
  };
}

// Admin & Seller: Ambil daftar stok per cabang dari database
router.get('/', authenticate, authorizeRoles('Admin', 'Seller'), async (req, res, next) => {
  try {
    // Sinkronkan produk baru yang dibuat Admin (P-A02) ke tabel store_stocks agar langsung muncul di P-A03
    const [allStores, allProducts] = await Promise.all([
      Store.findAll({ where: { is_active: true }, order: [['id', 'ASC']] }),
      Product.findAll({ attributes: ['id', 'stock'], order: [['id', 'ASC']] }),
    ]);

    if (allStores.length > 0 && allProducts.length > 0) {
      const existingCount = await StoreStock.count();
      if (existingCount < allStores.length * allProducts.length) {
        for (const prod of allProducts) {
          const existingForProd = await StoreStock.count({ where: { product_id: prod.id } });
          if (existingForProd === 0) {
            const totalStock = Math.max(0, Number(prod.stock) || 0);
            const baseShare = Math.floor(totalStock / allStores.length);
            let remainder = totalStock % allStores.length;
            for (const st of allStores) {
              const qty = baseShare + (remainder > 0 ? 1 : 0);
              if (remainder > 0) remainder -= 1;
              await StoreStock.findOrCreate({
                where: { store_id: st.id, product_id: prod.id },
                defaults: { store_id: st.id, product_id: prod.id, stock: qty },
              });
            }
          }
        }
      }
    }

    const storeCode = String(req.query.storeCode || '').trim().toUpperCase();
    const storeWhere = storeCode ? { code: storeCode } : undefined;

    const rows = await StoreStock.findAll({
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'code', 'name', 'city'],
          where: storeWhere,
          required: true,
        },
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'sku', 'description', 'status'],
          include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
          required: true,
        },
      ],
      order: [['product_id', 'ASC']],
    });

    return res.status(200).json({
      data: rows.map(serializeStockRow),
      message: 'Data stok cabang berhasil dimuat dari database',
    });
  } catch (err) {
    return next(err);
  }
});

// Admin & Seller: Perbarui stok cabang dan sinkronkan total stok produk di SQLite
router.patch('/:id', authenticate, authorizeRoles('Admin', 'Seller'), async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const stockRow = await StoreStock.findByPk(req.params.id, { transaction: t });
    if (!stockRow) {
      await t.rollback();
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Data stok cabang tidak ditemukan.' },
      });
    }

    const nextStock = Number(req.body?.stock);
    if (!Number.isInteger(nextStock) || nextStock < 0) {
      await t.rollback();
      return res.status(422).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Nilai stok harus berupa bilangan bulat 0 atau lebih besar.',
          fields: { stock: 'Nilai stok tidak valid' },
        },
      });
    }

    const updateFields = { stock: nextStock };
    if (req.body?.minStock !== undefined) {
      const nextMinStock = Number(req.body.minStock);
      if (!Number.isInteger(nextMinStock) || nextMinStock < 0) {
        await t.rollback();
        return res.status(422).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Batas minimum stok harus berupa bilangan bulat 0 atau lebih besar.',
            fields: { minStock: 'Nilai minimum stok tidak valid' },
          },
        });
      }
      updateFields.min_stock = nextMinStock;
    }

    await stockRow.update(updateFields, { transaction: t });

    // Hitung ulang total stok produk di tabel products
    const allBranchStocks = await StoreStock.findAll({
      where: { product_id: stockRow.product_id },
      transaction: t,
    });
    const totalProductStock = allBranchStocks.reduce((acc, s) => acc + Number(s.stock || 0), 0);
    await Product.update(
      { stock: totalProductStock },
      { where: { id: stockRow.product_id }, transaction: t }
    );

    await t.commit();

    const updated = await StoreStock.findByPk(stockRow.id, {
      include: [
        { model: Store, as: 'store', attributes: ['id', 'code', 'name', 'city'] },
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'sku', 'description', 'status'],
          include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
        },
      ],
    });

    return res.status(200).json({
      data: serializeStockRow(updated),
      message: 'Stok cabang berhasil diperbarui dan disinkronkan ke produk.',
    });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
});

module.exports = router;
