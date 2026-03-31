function productCard(product) {
  return `
    <article class="card product-card">
      <img src="${product.image_url || ''}" alt="${product.name}" loading="lazy" />
      <div>
        <h3>${product.name}</h3>
        <p>${product.description.slice(0, 90)}...</p>
        <div class="inline-actions">
          <span class="badge">${product.category}</span>
          <span class="badge">${product.condition}</span>
        </div>
      </div>
      <div class="inline-actions" style="justify-content: space-between; align-items: center;">
        <span class="price">Rs ${Number(product.price).toFixed(2)}</span>
        <a class="btn btn-outline" href="/buyer/product-detail.html?id=${product.id}">View</a>
      </div>
    </article>
  `;
}

async function loadProducts(params = '') {
  const { products } = await window.API.get(`/api/products${params}`);
  const container = document.getElementById('productsGrid');

  if (!products.length) {
    container.innerHTML = '<p>No products matched your filters.</p>';
    return;
  }

  container.innerHTML = products.map(productCard).join('');
}

(async () => {
  await window.injectLayout();

  const filterForm = document.getElementById('filterForm');
  if (!filterForm) return;

  await loadProducts();

  filterForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const params = new URLSearchParams();
    const category = document.getElementById('category').value;
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;

    if (category) params.set('category', category);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);

    await loadProducts(params.toString() ? `?${params.toString()}` : '');
  });
})();
