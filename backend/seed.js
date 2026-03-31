const bcrypt = require('bcrypt');
const { pool } = require('./config/db');

async function seed() {
  const buyerHash = await bcrypt.hash('buyer123', 10);
  const sellerHash = await bcrypt.hash('seller123', 10);

  await pool.execute('DELETE FROM order_items');
  await pool.execute('DELETE FROM orders');
  await pool.execute('DELETE FROM products');
  await pool.execute('DELETE FROM users');

  const [buyerResult] = await pool.execute(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    ['Maya Buyer', 'buyer@example.com', buyerHash, 'buyer']
  );

  const [sellerResult] = await pool.execute(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    ['Eli Seller', 'seller@example.com', sellerHash, 'seller']
  );

  const sellerId = sellerResult.insertId;

  const demoProducts = [
    {
      name: 'Vintage Denim Jacket',
      description: 'Classic oversized denim jacket from the 90s with light fading.',
      price: 49.99,
      condition: 'Good',
      category: 'clothing',
      imageUrl:
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Leather Crossbody Bag',
      description: 'Compact brown leather bag with adjustable strap and brass details.',
      price: 35.0,
      condition: 'Like new',
      category: 'accessories',
      imageUrl:
        'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Retro White Sneakers',
      description: 'Comfortable low-top sneakers with minimal wear and clean soles.',
      price: 28.5,
      condition: 'Fair',
      category: 'footwear',
      imageUrl:
        'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80'
    }
  ];

  for (const product of demoProducts) {
    await pool.execute(
      `
        INSERT INTO products (seller_id, name, description, price, \`condition\`, category, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        sellerId,
        product.name,
        product.description,
        product.price,
        product.condition,
        product.category,
        product.imageUrl
      ]
    );
  }

  console.log('Seed complete.');
  console.log('Buyer login: buyer@example.com / buyer123');
  console.log('Seller login: seller@example.com / seller123');

  await pool.end();
}

seed().catch(async (error) => {
  console.error('Seeding failed:', error.message);
  await pool.end();
  process.exit(1);
});
