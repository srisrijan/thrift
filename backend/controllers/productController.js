const Product = require('../models/Product');

async function listProducts(req, res) {
  try {
    const { category, minPrice, maxPrice } = req.query;
    const products = await Product.list({ category, minPrice, maxPrice });
    return res.json({ products });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch products.', details: error.message });
  }
}

async function getProduct(req, res) {
  try {
    const product = await Product.findById(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    return res.json({ product });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch product details.', details: error.message });
  }
}

async function createProduct(req, res) {
  try {
    const { name, description, price, condition, category, imageUrl } = req.body;

    if (!name || !description || !price || !condition || !category) {
      return res.status(400).json({
        message: 'Name, description, price, condition, and category are required.'
      });
    }

    const productId = await Product.create({
      sellerId: req.session.user.id,
      name,
      description,
      price,
      condition,
      category,
      imageUrl
    });

    const product = await Product.findById(productId);
    return res.status(201).json({ message: 'Product created successfully.', product });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create product.', details: error.message });
  }
}

async function updateProduct(req, res) {
  try {
    const { name, description, price, condition, category, imageUrl } = req.body;

    if (!name || !description || !price || !condition || !category) {
      return res.status(400).json({
        message: 'Name, description, price, condition, and category are required.'
      });
    }

    const updated = await Product.updateById(Number(req.params.id), req.session.user.id, {
      name,
      description,
      price,
      condition,
      category,
      imageUrl
    });

    if (!updated) {
      return res.status(404).json({ message: 'Product not found or not owned by seller.' });
    }

    const product = await Product.findById(Number(req.params.id));
    return res.json({ message: 'Product updated successfully.', product });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update product.', details: error.message });
  }
}

async function deleteProduct(req, res) {
  try {
    const deleted = await Product.deleteById(Number(req.params.id), req.session.user.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found or not owned by seller.' });
    }

    return res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete product.', details: error.message });
  }
}

async function listSellerProducts(req, res) {
  try {
    const products = await Product.list({ sellerId: req.session.user.id });
    return res.json({ products });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch seller products.', details: error.message });
  }
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  listSellerProducts
};
