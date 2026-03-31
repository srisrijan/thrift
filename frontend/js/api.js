const API = {
  async request(path, options = {}) {
    const response = await fetch(path, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = data.message || 'Request failed.';
      throw new Error(message);
    }

    return data;
  },

  get(path) {
    return this.request(path, { method: 'GET' });
  },

  post(path, payload) {
    return this.request(path, { method: 'POST', body: JSON.stringify(payload) });
  },

  put(path, payload) {
    return this.request(path, { method: 'PUT', body: JSON.stringify(payload) });
  },

  delete(path) {
    return this.request(path, { method: 'DELETE' });
  }
};

window.API = API;
