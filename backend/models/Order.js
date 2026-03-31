const { pool } = require('../config/db');

class Order {
  static async createWithItems({ buyerId, cartItems }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const productIds = Object.keys(cartItems).map((id) => Number(id));
      if (productIds.length === 0) {
        throw new Error('Cart is empty.');
      }

      const placeholders = productIds.map(() => '?').join(',');
      const [products] = await connection.execute(
        `SELECT id, seller_id, name, price FROM products WHERE id IN (${placeholders})`,
        productIds
      );

      if (products.length !== productIds.length) {
        throw new Error('Some items in the cart are no longer available.');
      }

      let totalAmount = 0;
      const orderItems = products.map((product) => {
        const quantity = Number(cartItems[product.id]);
        const lineTotal = Number(product.price) * quantity;
        totalAmount += lineTotal;
        return {
          productId: product.id,
          quantity,
          priceAtPurchase: Number(product.price)
        };
      });

      const [orderResult] = await connection.execute(
        'INSERT INTO orders (buyer_id, total_amount, status) VALUES (?, ?, ?)',
        [buyerId, totalAmount, 'completed']
      );

      const orderId = orderResult.insertId;

      for (const item of orderItems) {
        await connection.execute(
          `
            INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
            VALUES (?, ?, ?, ?)
          `,
          [orderId, item.productId, item.quantity, item.priceAtPurchase]
        );
      }

      await connection.commit();
      return orderId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async listBuyerOrders(buyerId) {
    const [orders] = await pool.execute(
      `
        SELECT id, buyer_id, total_amount, status, created_at
        FROM orders
        WHERE buyer_id = ?
        ORDER BY created_at DESC
      `,
      [buyerId]
    );

    if (!orders.length) {
      return [];
    }

    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => '?').join(',');
    const [items] = await pool.execute(
      `
        SELECT
          oi.order_id,
          oi.product_id,
          oi.quantity,
          oi.price_at_purchase,
          p.name AS product_name,
          p.image_url
        FROM order_items oi
        JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id IN (${placeholders})
      `,
      orderIds
    );

    const grouped = new Map();
    for (const item of items) {
      if (!grouped.has(item.order_id)) grouped.set(item.order_id, []);
      grouped.get(item.order_id).push(item);
    }

    return orders.map((order) => ({
      ...order,
      items: grouped.get(order.id) || []
    }));
  }

  static async listSellerOrders(sellerId) {
    const [rows] = await pool.execute(
      `
        SELECT
          o.id AS order_id,
          o.status,
          o.created_at,
          u.name AS buyer_name,
          u.email AS buyer_email,
          oi.quantity,
          oi.price_at_purchase,
          p.id AS product_id,
          p.name AS product_name,
          p.image_url
        FROM orders o
        JOIN users u ON u.id = o.buyer_id
        JOIN order_items oi ON oi.order_id = o.id
        JOIN products p ON p.id = oi.product_id
        WHERE p.seller_id = ?
        ORDER BY o.created_at DESC
      `,
      [sellerId]
    );

    const grouped = new Map();
    for (const row of rows) {
      if (!grouped.has(row.order_id)) {
        grouped.set(row.order_id, {
          orderId: row.order_id,
          status: row.status,
          createdAt: row.created_at,
          buyerName: row.buyer_name,
          buyerEmail: row.buyer_email,
          items: []
        });
      }

      grouped.get(row.order_id).items.push({
        productId: row.product_id,
        productName: row.product_name,
        quantity: row.quantity,
        priceAtPurchase: row.price_at_purchase,
        imageUrl: row.image_url
      });
    }

    return Array.from(grouped.values());
  }
}

module.exports = Order;
