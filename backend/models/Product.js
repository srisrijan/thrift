const { pool } = require('../config/db');

class Product {
  static async list({ category, minPrice, maxPrice, sellerId }) {
    const params = [];
    const filters = [];

    if (category) {
      filters.push('p.category = ?');
      params.push(category);
    }

    if (minPrice !== undefined) {
      filters.push('p.price >= ?');
      params.push(Number(minPrice));
    }

    if (maxPrice !== undefined) {
      filters.push('p.price <= ?');
      params.push(Number(maxPrice));
    }

    if (sellerId !== undefined) {
      filters.push('p.seller_id = ?');
      params.push(Number(sellerId));
    }

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    const sql = `
      SELECT
        p.id,
        p.seller_id,
        p.name,
        p.description,
        p.price,
        p.condition,
        p.category,
        p.image_url,
        p.created_at,
        u.name AS seller_name,
        u.email AS seller_email
      FROM products p
      JOIN users u ON u.id = p.seller_id
      ${whereClause}
      ORDER BY p.created_at DESC
    `;

    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  static async findById(id) {
    const sql = `
      SELECT
        p.id,
        p.seller_id,
        p.name,
        p.description,
        p.price,
        p.condition,
        p.category,
        p.image_url,
        p.created_at,
        u.name AS seller_name,
        u.email AS seller_email
      FROM products p
      JOIN users u ON u.id = p.seller_id
      WHERE p.id = ?
      LIMIT 1
    `;

    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  }

  static async create({ sellerId, name, description, price, condition, category, imageUrl }) {
    const sql = `
      INSERT INTO products (seller_id, name, description, price, \`condition\`, category, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await pool.execute(sql, [
      sellerId,
      name,
      description,
      Number(price),
      condition,
      category,
      imageUrl || null
    ]);

    return result.insertId;
  }

  static async updateById(id, sellerId, data) {
    const sql = `
      UPDATE products
      SET name = ?, description = ?, price = ?, \`condition\` = ?, category = ?, image_url = ?
      WHERE id = ? AND seller_id = ?
    `;

    const [result] = await pool.execute(sql, [
      data.name,
      data.description,
      Number(data.price),
      data.condition,
      data.category,
      data.imageUrl || null,
      id,
      sellerId
    ]);

    return result.affectedRows > 0;
  }

  static async deleteById(id, sellerId) {
    const [result] = await pool.execute('DELETE FROM products WHERE id = ? AND seller_id = ?', [
      id,
      sellerId
    ]);
    return result.affectedRows > 0;
  }
}

module.exports = Product;
