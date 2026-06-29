// ==========================================
// API Service — JSONPlaceholder /users
// ==========================================

const API = (() => {
  const BASE_URL = 'https://jsonplaceholder.typicode.com';

  async function request(method, path, body = null) {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(`${BASE_URL}${path}`, options);

    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}: ${res.statusText}`);
      err.status = res.status;
      throw err;
    }

    // DELETE returns 200 with empty body
    const text = await res.text();
    return text ? JSON.parse(text) : {};
  }

  return {
    getUsers: () => request('GET', '/users'),

    createUser: (data) => request('POST', '/users', data),

    updateUser: (id, data) => request('PUT', `/users/${id}`, data),

    deleteUser: (id) => request('DELETE', `/users/${id}`),
  };
})();
