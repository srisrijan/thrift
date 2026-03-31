function cartItemTemplate(item) {
  return `
    <article class="cart-item">
      <h3>${item.product.name}</h3>
      <p>Quantity: ${item.quantity}</p>
      <p>Price each: Rs ${Number(item.product.price).toFixed(2)}</p>
      <p><strong>Subtotal: Rs ${Number(item.subtotal).toFixed(2)}</strong></p>
      <button class="btn-outline" data-remove="${item.product.id}">Remove</button>
    </article>
  `;
}

async function renderCart() {
  const { items, total } = await window.API.get('/api/cart');
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');

  if (!items.length) {
    container.innerHTML = '<p>Your cart is empty.</p>';
    totalEl.textContent = 'Rs 0.00';
    return;
  }

  container.innerHTML = items.map(cartItemTemplate).join('');
  totalEl.textContent = `Rs ${Number(total).toFixed(2)}`;

  container.querySelectorAll('[data-remove]').forEach((button) => {
    button.addEventListener('click', async () => {
      await window.API.delete(`/api/cart/${button.dataset.remove}`);
      await renderCart();
    });
  });
}

(async () => {
  await window.injectLayout();
  const messageEl = document.getElementById('message');
  const checkoutBtn = document.getElementById('checkoutBtn');

  await renderCart();

  checkoutBtn.addEventListener('click', async () => {
    try {
      await window.API.post('/api/checkout', {});
      messageEl.textContent = 'Checkout complete. Order added to your history.';
      messageEl.className = 'message success';
      await renderCart();
    } catch (error) {
      messageEl.textContent = error.message;
      messageEl.className = 'message error';
    }
  });
})();
