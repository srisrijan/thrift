(async () => {
  await window.injectLayout();

  const id = new URLSearchParams(window.location.search).get('id');
  const container = document.getElementById('productDetail');
  const messageEl = document.getElementById('message');

  if (!id) {
    container.innerHTML = '<p>Missing product ID.</p>';
    return;
  }

  try {
    const { product } = await window.API.get(`/api/products/${id}`);
    container.innerHTML = `
      <div class="card product-detail-layout">
        <figure class="product-detail-media">
          <img class="detail-image" src="${product.image_url || ''}" alt="${product.name}" />
        </figure>

        <div class="product-detail-body">
          <h2>${product.name}</h2>
          <p>${product.description}</p>

          <div class="product-detail-meta">
            <p><strong>Condition:</strong> ${product.condition}</p>
            <p><strong>Category:</strong> ${product.category}</p>
            <p><strong>Seller:</strong> ${product.seller_name} (${product.seller_email})</p>
          </div>

          <p class="price">Rs ${Number(product.price).toFixed(2)}</p>
          <div class="inline-actions">
            <button id="addToCartBtn">Add to Cart</button>
            <a class="btn btn-outline" href="/buyer/products.html">Back to Products</a>
          </div>
        </div>
      </div>
    `;

    const addToCartBtn = document.getElementById('addToCartBtn');
    addToCartBtn.addEventListener('click', async () => {
      try {
        await window.API.post('/api/cart', { productId: product.id, quantity: 1 });
        messageEl.textContent = 'Added to cart.';
        messageEl.className = 'message success';
      } catch (error) {
        messageEl.textContent = error.message;
        messageEl.className = 'message error';
      }
    });
  } catch (error) {
    container.innerHTML = `<p>${error.message}</p>`;
  }
})();
