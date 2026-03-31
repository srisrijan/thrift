function showMessage(el, text, type) {
  el.textContent = text;
  el.className = `message ${type}`;
}

(async () => {
  await window.injectLayout();

  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');

  if (registerForm) {
    const roleInput = document.getElementById('role');
    const preset = new URLSearchParams(window.location.search).get('role');
    if (preset === 'buyer' || preset === 'seller') {
      roleInput.value = preset;
    }

    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const messageEl = document.getElementById('message');

      const payload = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
        role: document.getElementById('role').value
      };

      try {
        await window.API.post('/api/register', payload);
        showMessage(messageEl, 'Registration successful. Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = payload.role === 'seller' ? '/seller/dashboard.html' : '/buyer/products.html';
        }, 900);
      } catch (error) {
        showMessage(messageEl, error.message, 'error');
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const messageEl = document.getElementById('message');

      const payload = {
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value
      };

      try {
        const data = await window.API.post('/api/login', payload);
        showMessage(messageEl, 'Login successful. Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = data.user.role === 'seller' ? '/seller/dashboard.html' : '/buyer/products.html';
        }, 900);
      } catch (error) {
        showMessage(messageEl, error.message, 'error');
      }
    });
  }
})();
