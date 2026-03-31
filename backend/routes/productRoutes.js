const express = require('express');
const productController = require('../controllers/productController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/products', productController.listProducts);
router.get('/products/:id', productController.getProduct);
router.post('/products', requireAuth, requireRole('seller'), productController.createProduct);
router.put('/products/:id', requireAuth, requireRole('seller'), productController.updateProduct);
router.delete('/products/:id', requireAuth, requireRole('seller'), productController.deleteProduct);
router.get('/seller/products', requireAuth, requireRole('seller'), productController.listSellerProducts);

module.exports = router;
