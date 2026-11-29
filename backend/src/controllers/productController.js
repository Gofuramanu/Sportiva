// src/controllers/productController.js
const { Op } = require('sequelize');
const { Product, Category, Store, StoreStock, sequelize } = require('../models');

async function syncBranchStocksForProduct(productId, targetTotalStock, transaction) {
  const safeTotal = Math.max(0, Number(targetTotalStock) || 0);
  const stores = await Store.findAll({
    where: { is_active: true },
    order: [['id', 'ASC']],
    transaction,
  });
  if (stores.length === 0) return;

  const existing = await StoreStock.findAll({
    where: { product_id: productId },
    order: [['store_id', 'ASC']],
    transaction,
  });

  if (existing.length === 0) {
    const base = Math.floor(safeTotal / stores.length);
    let rem = safeTotal % stores.length;
    for (const st of stores) {
      const qty = base + (rem > 0 ? 1 : 0);
      if (rem > 0) rem -= 1;
      await StoreStock.create(
        { store_id: st.id, product_id: productId, stock: qty, min_stock: 10 },
        { transaction }
      );
    }
    return;
  }

  const currentSum = existing.reduce((sum, s) => sum + Number(s.stock || 0), 0);
  let delta = safeTotal - currentSum;
  if (delta === 0) return;

  if (delta > 0) {
    // Tambahkan selisih stok masuk ke cabang utama pertama
    await existing[0].update({ stock: Number(existing[0].stock || 0) + delta }, { transaction });
  } else {
    // Kurangi secara proporsional dari cabang agar tidak negatif
    let toDeduct = Math.abs(delta);
    for (const row of existing) {
      if (toDeduct <= 0) break;
      const available = Number(row.stock || 0);
      const take = Math.min(available, toDeduct);
      if (take > 0) {
        await row.update({ stock: available - take }, { transaction });
        toDeduct -= take;
      }
    }
  }
}

const ALLOWED_ROLES = ['Seller', 'Admin'];
const ALLOWED_STATUSES = ['active', 'draft', 'archived'];
const ALLOWED_SORT_FIELDS = ['created_at', 'price', 'name'];
const ALLOWED_SORT_ORDERS = ['asc', 'desc'];

/**
 * Validates product input fields for CREATE (requireAll=true) and PATCH (requireAll=false).
 */
function validateProductInput(body, { requireAll = true } = {}) {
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
    const numCategory = Number(category_id);
    if (!category_id || Number.isNaN(numCategory) || !Number.isInteger(numCategory) || numCategory <= 0) {
      errors.category_id = 'Kategori wajib diisi';
    }
  }

  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    errors.status = 'Status harus bernilai active, draft, atau archived';
  }

  return errors;
}

exports.createProduct = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    // 1. Otorisasi (Role Access)
    if (!req.user || !ALLOWED_ROLES.includes(req.user.role)) {
      await t.rollback();
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Akses ditolak' },
      });
    }

    const { name, sku, category_id, price, stock, description, status, image_url } = req.body || {};

    // 2. Server-side Validation (HTTP 422)
    const errors = validateProductInput(req.body, { requireAll: true });
    if (Object.keys(errors).length > 0) {
      await t.rollback();
      return res.status(422).json({
        error: { code: 'VALIDATION_ERROR', message: 'Periksa input', fields: errors },
      });
    }

    // 3. Business Logic: Category must exist and be active
    const category = await Category.findByPk(Number(category_id), { transaction: t });
    if (!category || category.status !== 'active') {
      await t.rollback();
      return res.status(409).json({
        error: { code: 'BUSINESS_RULE', message: 'Kategori tidak valid' },
      });
    }

    // 4. Atomic Database Transaction
    const newProduct = await Product.create(
      {
        name: name.trim(),
        sku: sku ? String(sku).trim() : null,
        category_id: Number(category_id),
        price: Number(price),
        stock: stock !== undefined && stock !== '' ? Number(stock) : 0,
        description: description ? String(description).trim() : '',
        status: status || 'draft',
        image_url: image_url ? String(image_url).trim() : '',
        seller_id: req.user.id,
      },
      { transaction: t }
    );

    if (!newProduct.sku) {
      await newProduct.update(
        { sku: `SPV-${String(newProduct.id).padStart(3, '0')}` },
        { transaction: t }
      );
    }

    await syncBranchStocksForProduct(newProduct.id, newProduct.stock, t);

    await t.commit();

    const createdWithCategory = await Product.findByPk(newProduct.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'status'] }],
    });

    return res.status(201).json({
      data: createdWithCategory,
      message: 'Produk berhasil dibuat',
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Gangguan server' },
    });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const {
      q,
      category,
      status,
      sort = 'created_at',
      order = 'desc',
      page = '1',
      limit = '10',
    } = req.query;

    // Validate query parameters against contract whitelist
    const normalizedSort = ALLOWED_SORT_FIELDS.includes(sort) ? sort : 'created_at';
    const normalizedOrder = ALLOWED_SORT_ORDERS.includes(String(order).toLowerCase())
      ? String(order).toLowerCase()
      : 'desc';

    const parsedPage = parseInt(page, 10);
    const parsedLimit = parseInt(limit, 10);

    if (
      Number.isNaN(parsedPage) ||
      parsedPage <= 0 ||
      Number.isNaN(parsedLimit) ||
      parsedLimit <= 0 ||
      parsedLimit > 100
    ) {
      return res.status(400).json({
        error: {
          code: 'BAD_REQUEST',
          message: 'Parameter page dan limit harus berupa bilangan bulat positif',
        },
      });
    }

    const where = {};

    if (q && String(q).trim() !== '') {
      const keyword = `%${String(q).trim().toLowerCase()}%`;
      where[Op.or] = [
        sequelize.where(sequelize.fn('LOWER', sequelize.col('Product.name')), { [Op.like]: keyword }),
        sequelize.where(sequelize.fn('LOWER', sequelize.col('Product.sku')), { [Op.like]: keyword }),
        sequelize.where(sequelize.fn('LOWER', sequelize.col('Product.description')), {
          [Op.like]: keyword,
        }),
      ];
    }

    if (category !== undefined && category !== '') {
      const parsedCategory = parseInt(category, 10);
      if (Number.isNaN(parsedCategory) || parsedCategory <= 0) {
        return res.status(400).json({
          error: { code: 'BAD_REQUEST', message: 'Parameter category harus berupa integer valid' },
        });
      }
      where.category_id = parsedCategory;
    }

    if (status !== undefined && status !== '') {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          error: {
            code: 'BAD_REQUEST',
            message: 'Parameter status harus bernilai active, draft, atau archived',
          },
        });
      }
      where.status = status;
    }

    const offset = (parsedPage - 1) * parsedLimit;

    const result = await Product.findAndCountAll({
      where,
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'status'] }],
      order: [
        [normalizedSort, normalizedOrder.toUpperCase()],
        ['id', 'DESC'],
      ],
      limit: parsedLimit,
      offset,
    });

    return res.status(200).json({
      data: result.rows,
      total: result.count,
      page: parsedPage,
      limit: parsedLimit,
    });
  } catch (error) {
    return res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Gangguan server' },
    });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const productId = parseInt(req.params.id, 10);
    if (Number.isNaN(productId) || productId <= 0) {
      return res.status(400).json({
        error: { code: 'BAD_REQUEST', message: 'ID produk harus berupa integer positif' },
      });
    }

    const product = await Product.findByPk(productId, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'status'] }],
    });

    if (!product) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Produk tidak ditemukan' },
      });
    }

    return res.status(200).json({ data: product });
  } catch (error) {
    return res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Gangguan server' },
    });
  }
};

exports.updateProduct = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const productId = parseInt(req.params.id, 10);
    if (Number.isNaN(productId) || productId <= 0) {
      await t.rollback();
      return res.status(400).json({
        error: { code: 'BAD_REQUEST', message: 'ID produk harus berupa integer positif' },
      });
    }

    const product = await Product.findByPk(productId, { transaction: t });
    if (!product) {
      await t.rollback();
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Produk tidak ditemukan' },
      });
    }

    // Cek Otorisasi & Kepemilikan Data (Admin atau Seller pemilik)
    if (
      !req.user ||
      !ALLOWED_ROLES.includes(req.user.role) ||
      (req.user.role !== 'Admin' && Number(product.seller_id) !== Number(req.user.id))
    ) {
      await t.rollback();
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Bukan pemilik data' },
      });
    }

    // Validasi Input Field yang Diperbarui (HTTP 422)
    const errors = validateProductInput(req.body, { requireAll: false });
    if (Object.keys(errors).length > 0) {
      await t.rollback();
      return res.status(422).json({
        error: { code: 'VALIDATION_ERROR', message: 'Periksa input', fields: errors },
      });
    }

    // Business Logic 1: Kategori harus aktif jika diubah
    if (req.body.category_id !== undefined) {
      const category = await Category.findByPk(Number(req.body.category_id), { transaction: t });
      if (!category || category.status !== 'active') {
        await t.rollback();
        return res.status(409).json({
          error: { code: 'BUSINESS_RULE', message: 'Kategori tidak valid' },
        });
      }
    }

    // Business Logic 2: Produk berstatus archived tidak boleh langsung diaktifkan
    if (req.body.status === 'active' && product.status === 'archived') {
      await t.rollback();
      return res.status(409).json({
        error: { code: 'CONFLICT', message: 'Produk terarsip tidak bisa diaktifkan' },
      });
    }

    // Whitelist field yang diizinkan untuk diubah (cegah modifikasi id / seller_id)
    const allowedUpdates = {};
    const updatableFields = ['name', 'sku', 'category_id', 'price', 'stock', 'description', 'status', 'image_url'];
    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'price' || field === 'stock' || field === 'category_id') {
          allowedUpdates[field] = Number(req.body[field]);
        } else if (typeof req.body[field] === 'string') {
          allowedUpdates[field] = req.body[field].trim();
        } else {
          allowedUpdates[field] = req.body[field];
        }
      }
    });

    await product.update(allowedUpdates, { transaction: t });
    if (allowedUpdates.stock !== undefined) {
      await syncBranchStocksForProduct(product.id, allowedUpdates.stock, t);
    }
    await t.commit();

    const updatedWithCategory = await Product.findByPk(product.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'status'] }],
    });

    return res.status(200).json({
      data: updatedWithCategory,
      message: 'Produk diperbarui',
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Gangguan server' },
    });
  }
};

exports.deleteProduct = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const productId = parseInt(req.params.id, 10);
    if (Number.isNaN(productId) || productId <= 0) {
      await t.rollback();
      return res.status(400).json({
        error: { code: 'BAD_REQUEST', message: 'ID produk harus berupa integer positif' },
      });
    }

    const product = await Product.findByPk(productId, { transaction: t });
    if (!product) {
      await t.rollback();
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Produk tidak ditemukan' },
      });
    }

    if (
      !req.user ||
      !ALLOWED_ROLES.includes(req.user.role) ||
      (req.user.role !== 'Admin' && Number(product.seller_id) !== Number(req.user.id))
    ) {
      await t.rollback();
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Bukan pemilik data' },
      });
    }

    await StoreStock.destroy({ where: { product_id: product.id }, transaction: t });
    await product.destroy({ transaction: t });
    await t.commit();

    return res.status(200).json({ message: 'Produk berhasil dihapus' });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      error: { code: 'SERVER_ERROR', message: 'Gangguan server' },
    });
  }
};
