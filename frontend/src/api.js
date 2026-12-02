// Relative /api paths are routed to the backend service by the Vercel rewrite.
// VITE_API_URL is only needed if the API is hosted on a separate origin.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function apiUrl(path) {
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

function authHeader() {
  const t = localStorage.getItem('admin_token');
  return t ? { Authorization: `Bearer ${t}` } : {};
}

function messageFrom(response, text) {
  try {
    const data = JSON.parse(text);
    if (data && (data.error || data.message)) return data.error || data.message;
  } catch { /* plain text response */ }
  return text || `${response.status} ${response.statusText}`;
}

async function request(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    ...options,
    headers: { ...authHeader(), ...(options.headers || {}) },
  });
  if (!response.ok) {
    let text = '';
    try { text = await response.text(); } catch { /* ignore */ }
    const error = new Error(messageFrom(response, text));
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body || {}),
  };
}

export const api = {
  get(path) {
    return request(path);
  },
  post(path, body) {
    return request(path, jsonOptions('POST', body || {}));
  },
  put(path, body) {
    return request(path, jsonOptions('PUT', body || {}));
  },
  del(path) {
    return request(path, { method: 'DELETE' });
  },
};
