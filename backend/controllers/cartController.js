const Product = require('../models/Product');

function getSessionCart(req) {
  if (!req.session.cart) {
    req.session.cart = {};
  }
  return req.session.cart;
}

async function getCart(req, res) {
  try {
    const cart = getSessionCart(req);
    const productIds = Object.keys(cart).map((id) => Number(id));

    if (!productIds.length) {
      return res.json({ items: [], total: 0 });
    }

    const products = await Promise.all(productIds.map((id) => Product.findById(id)));
    const validProducts = products.filter(Boolean);

    const items = validProducts.map((product) => ({
      product,
      quantity: Number(cart[product.id]),
      subtotal: Number(product.price) * Number(cart[product.id])
    }));

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    return res.json({ items, total });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch cart.', details: error.message });
  }
}

async function addToCart(req, res) {
  try {
    const { productId, quantity } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'productId is required.' });
    }

    const product = await Product.findById(Number(productId));
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const qty = Number(quantity || 1);
    if (qty < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1.' });
    }

    const cart = getSessionCart(req);
    cart[product.id] = Number(cart[product.id] || 0) + qty;

    return res.status(201).json({ message: 'Item added to cart.', cart });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add item to cart.', details: error.message });
  }
}

function removeFromCart(req, res) {
  try {
    const productId = Number(req.params.productId);
    const cart = getSessionCart(req);

    if (!cart[productId]) {
      return res.status(404).json({ message: 'Item not found in cart.' });
    }

    delete cart[productId];
    return res.json({ message: 'Item removed from cart.', cart });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to remove item from cart.', details: error.message });
  }
}

module.exports = {
  getCart,
  addToCart,
  removeFromCart,
  getSessionCart
};
