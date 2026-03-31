const express = require('express');
const orderController = require('../controllers/orderController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/checkout', requireAuth, requireRole('buyer'), orderController.checkout);
router.get('/orders', requireAuth, requireRole('buyer'), orderController.buyerOrders);
router.get('/seller/orders', requireAuth, requireRole('seller'), orderController.sellerOrders);

module.exports = router;
