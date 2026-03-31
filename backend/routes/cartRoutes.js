const express = require('express');
const cartController = require('../controllers/cartController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/cart', requireAuth, requireRole('buyer'), cartController.getCart);
router.post('/cart', requireAuth, requireRole('buyer'), cartController.addToCart);
router.delete('/cart/:productId', requireAuth, requireRole('buyer'), cartController.removeFromCart);

module.exports = router;
