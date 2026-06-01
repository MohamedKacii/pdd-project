const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5114/api';

async function request(path, options = {}) {
  const { body, method, ...rest } = options;
  const token = localStorage.getItem('token');

  const fetchOptions = {
    method: method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    ...rest,
  };

  if (body !== undefined) {
    fetchOptions.body = body;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, fetchOptions);
  } catch (err) {
    throw new Error('Impossible de contacter le serveur. Vérifiez que le backend est en marche.');
  }

  // 401 Unauthorized — redirect to login
  if (res.status === 401) {
    localStorage.removeItem('token');
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
    throw new Error('Session expirée. Veuillez vous reconnecter.');
  }

  // 204 No Content (delete success)
  if (res.status === 204) return null;

  // Try to parse JSON
  let data;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = data?.error || data?.title || `Erreur ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  del: (path) => request(path, { method: 'DELETE' }),
};
