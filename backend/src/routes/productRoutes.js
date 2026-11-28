// src/routes/productRoutes.js
const express = require('express');
const productController = require('../controllers/productController');
const { authenticate, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public Read Endpoints
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

// Protected Write Endpoints (Admin & Seller)
router.post('/', authenticate, authorizeRoles('Admin', 'Seller'), productController.createProduct);
router.patch('/:id', authenticate, authorizeRoles('Admin', 'Seller'), productController.updateProduct);
router.delete('/:id', authenticate, authorizeRoles('Admin', 'Seller'), productController.deleteProduct);

module.exports = router;
