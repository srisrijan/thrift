function sellerProductTemplate(product) {
  return `
    <article class="card product-card seller-product-card">
      <img src="${product.image_url || ''}" alt="${product.name}" />
      <h3>${product.name}</h3>
      <p>${product.description.slice(0, 120)}...</p>
      <p class="price">Rs ${Number(product.price).toFixed(2)}</p>
      <div class="inline-actions">
        <button data-edit="${product.id}" class="btn-outline">Edit</button>
        <button data-delete="${product.id}" class="btn-outline">Delete</button>
      </div>
    </article>
  `;
}

function formatRs(value) {
  return `Rs ${Number(value).toFixed(2)}`;
}

function buildSalesMetrics(orders) {
  const buyers = new Set();
  const productStats = new Map();
  let totalSales = 0;
  let totalItemsSold = 0;

  for (const order of orders) {
    buyers.add(order.buyerEmail);
    for (const item of order.items) {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.priceAtPurchase);
      const lineTotal = quantity * unitPrice;

      totalItemsSold += quantity;
      totalSales += lineTotal;

      if (!productStats.has(item.productName)) {
        productStats.set(item.productName, { quantity: 0, revenue: 0 });
      }

      const current = productStats.get(item.productName);
      current.quantity += quantity;
      current.revenue += lineTotal;
    }
  }

  let topProduct = 'No sales yet';
  let topRevenue = 0;
  for (const [name, stat] of productStats.entries()) {
    if (stat.revenue > topRevenue) {
      topRevenue = stat.revenue;
      topProduct = name;
    }
  }

  return {
    totalSales,
    totalItemsSold,
    totalOrders: orders.length,
    buyerCount: buyers.size,
    topProduct,
    topRevenue
  };
}

function renderSalesSummary(orders) {
  const summaryEl = document.getElementById('salesSummary');
  if (!orders.length) {
    summaryEl.innerHTML = '<p class="section-note">No sales yet. Your metrics will appear after the first order.</p>';
    return;
  }

  const metrics = buildSalesMetrics(orders);
  summaryEl.innerHTML = `
    <article class="stat-card">
      <p>Total Sales</p>
      <h3>${formatRs(metrics.totalSales)}</h3>
    </article>
    <article class="stat-card">
      <p>Total Orders</p>
      <h3>${metrics.totalOrders}</h3>
    </article>
    <article class="stat-card">
      <p>Items Sold</p>
      <h3>${metrics.totalItemsSold}</h3>
    </article>
    <article class="stat-card">
      <p>Unique Buyers</p>
      <h3>${metrics.buyerCount}</h3>
    </article>
    <article class="stat-card stat-card-wide">
      <p>Top Product</p>
      <h3>${metrics.topProduct}</h3>
      <small>Revenue: ${formatRs(metrics.topRevenue)}</small>
    </article>
  `;
}

function renderSalesDetails(orders) {
  const detailsEl = document.getElementById('salesDetails');

  if (!orders.length) {
    detailsEl.innerHTML = '<p>No sales details available yet.</p>';
    return;
  }

  const rows = [];
  for (const order of orders) {
    for (const item of order.items) {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.priceAtPurchase);
      rows.push({
        orderId: order.orderId,
        buyerName: order.buyerName,
        buyerEmail: order.buyerEmail,
        productName: item.productName,
        quantity,
        unitPrice,
        lineTotal: quantity * unitPrice,
        status: order.status,
        createdAt: order.createdAt
      });
    }
  }

  rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  detailsEl.innerHTML = `
    <div class="table-wrap card">
      <table class="sales-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Buyer</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Line Total</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>
                  <td>#${row.orderId}</td>
                  <td>${row.buyerName}<br /><small>${row.buyerEmail}</small></td>
                  <td>${row.productName}</td>
                  <td>${row.quantity}</td>
                  <td>${formatRs(row.unitPrice)}</td>
                  <td><strong>${formatRs(row.lineTotal)}</strong></td>
                  <td>${row.status}</td>
                  <td>${new Date(row.createdAt).toLocaleDateString()}</td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

function sellerOrderTemplate(order) {
  return `
    <article class="order">
      <h3>Order #${order.orderId}</h3>
      <p>Buyer: ${order.buyerName} (${order.buyerEmail})</p>
      <p>Status: ${order.status}</p>
      <p>Date: ${new Date(order.createdAt).toLocaleString()}</p>
      ${order.items
        .map(
          (item) => `
            <div class="order-item">
              <p><strong>${item.productName}</strong></p>
              <p>Quantity: ${item.quantity}</p>
              <p>Price: Rs ${Number(item.priceAtPurchase).toFixed(2)}</p>
            </div>
          `
        )
        .join('')}
    </article>
  `;
}

async function loadSellerProducts() {
  const { products } = await window.API.get('/api/seller/products');
  const container = document.getElementById('sellerProducts');

  if (!products.length) {
    container.innerHTML = '<p>No products yet. Add your first item below.</p>';
    return;
  }

  container.innerHTML = products.map(sellerProductTemplate).join('');

  container.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', async () => {
      await window.API.delete(`/api/products/${button.dataset.delete}`);
      await loadSellerProducts();
    });
  });

  container.querySelectorAll('[data-edit]').forEach((button) => {
    button.addEventListener('click', async () => {
      const id = button.dataset.edit;
      const name = prompt('New product name:');
      const description = prompt('New description:');
      const price = prompt('New price:');
      const condition = prompt('Condition (Like new/Good/Fair):');
      const category = prompt('Category (clothing/accessories/footwear):');
      const imageUrl = prompt('Image URL (optional):') || '';

      if (!name || !description || !price || !condition || !category) return;

      await window.API.put(`/api/products/${id}`, {
        name,
        description,
        price,
        condition,
        category,
        imageUrl
      });
      await loadSellerProducts();
    });
  });
}

async function loadSellerOrders() {
  const { orders } = await window.API.get('/api/seller/orders');
  const container = document.getElementById('sellerOrders');

  renderSalesSummary(orders);
  renderSalesDetails(orders);

  if (!orders.length) {
    container.innerHTML = '<p>No customer orders yet.</p>';
    return;
  }

  container.innerHTML = orders.map(sellerOrderTemplate).join('');
}

(async () => {
  await window.injectLayout();

  const form = document.getElementById('productForm');
  const messageEl = document.getElementById('message');

  await Promise.all([loadSellerProducts(), loadSellerOrders()]);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      name: document.getElementById('name').value.trim(),
      description: document.getElementById('description').value.trim(),
      price: document.getElementById('price').value,
      condition: document.getElementById('condition').value,
      category: document.getElementById('category').value,
      imageUrl: document.getElementById('imageUrl').value.trim()
    };

    try {
      await window.API.post('/api/products', payload);
      messageEl.textContent = 'Product added successfully.';
      messageEl.className = 'message success';
      form.reset();
      await Promise.all([loadSellerProducts(), loadSellerOrders()]);
    } catch (error) {
      messageEl.textContent = error.message;
      messageEl.className = 'message error';
    }
  });
})();
