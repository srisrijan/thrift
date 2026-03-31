const Order = require('../models/Order');
const { getSessionCart } = require('./cartController');

async function checkout(req, res) {
  try {
    const cart = getSessionCart(req);
    const hasItems = Object.keys(cart).length > 0;

    if (!hasItems) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const orderId = await Order.createWithItems({
      buyerId: req.session.user.id,
      cartItems: cart
    });

    req.session.cart = {};
    return res.status(201).json({ message: 'Order placed successfully.', orderId });
  } catch (error) {
    return res.status(500).json({ message: 'Checkout failed.', details: error.message });
  }
}

async function buyerOrders(req, res) {
  try {
    const orders = await Order.listBuyerOrders(req.session.user.id);
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch order history.', details: error.message });
  }
}

async function sellerOrders(req, res) {
  try {
    const orders = await Order.listSellerOrders(req.session.user.id);
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch seller orders.', details: error.message });
  }
}

module.exports = {
  checkout,
  buyerOrders,
  sellerOrders
};
