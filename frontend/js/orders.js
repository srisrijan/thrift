function itemTemplate(item) {
  return `
    <div class="order-item">
      <p><strong>${item.product_name}</strong></p>
      <p>Quantity: ${item.quantity}</p>
      <p>Paid each: Rs ${Number(item.price_at_purchase).toFixed(2)}</p>
    </div>
  `;
}

(async () => {
  await window.injectLayout();
  const container = document.getElementById('ordersList');

  try {
    const { orders } = await window.API.get('/api/orders');

    if (!orders.length) {
      container.innerHTML = '<p>You have no orders yet.</p>';
      return;
    }

    container.innerHTML = orders
      .map(
        (order) => `
          <article class="order">
            <h3>Order #${order.id}</h3>
            <p>Status: ${order.status}</p>
            <p>Total: <strong>Rs ${Number(order.total_amount).toFixed(2)}</strong></p>
            <p>Date: ${new Date(order.created_at).toLocaleString()}</p>
            ${order.items.map(itemTemplate).join('')}
          </article>
        `
      )
      .join('');
  } catch (error) {
    container.innerHTML = `<p>${error.message}</p>`;
  }
})();
