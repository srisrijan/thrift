function navLink(href, label) {
  const path = window.location.pathname;
  const active = path === href ? 'active' : '';
  return `<a class="nav-link ${active}" href="${href}">${label}</a>`;
}

async function injectLayout() {
  let user = null;
  try {
    const me = await window.API.get('/api/me');
    user = me.user;
  } catch (error) {
    user = null;
  }

  const roleLinks = user?.role === 'buyer'
    ? [
        navLink('/buyer/products.html', 'Shop'),
        navLink('/buyer/cart.html', 'Cart'),
        navLink('/buyer/orders.html', 'Orders')
      ].join('')
    : user?.role === 'seller'
      ? [navLink('/seller/dashboard.html', 'Seller Dashboard')].join('')
      : '';

  const authLinks = user
    ? `<a class="nav-link" href="#" id="logoutBtn">Logout</a>`
    : `${navLink('/login.html', 'Login')}${navLink('/register.html', 'Register')}`;

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="header-inner">
      <a href="/index.html" class="brand">Thrifted & Found</a>
      <nav class="nav-links">
        ${navLink('/about.html', 'About')}
        ${navLink('/contact.html', 'Contact')}
        ${roleLinks}
        ${authLinks}
      </nav>
    </div>
  `;

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="footer-inner">
      <strong>Thrifted & Found</strong> · Sustainable style, second life.
    </div>
  `;

  document.body.prepend(header);
  document.body.appendChild(footer);

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (event) => {
      event.preventDefault();
      await window.API.get('/api/logout');
      window.location.href = '/login.html';
    });
  }
}

window.injectLayout = injectLayout;
