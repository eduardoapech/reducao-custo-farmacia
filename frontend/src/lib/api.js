import { getToken } from './auth.js';

const API_URL = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  if (options.json) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;
  if (!res.ok) {
    const message = data?.error || `Erro HTTP ${res.status}`;
    const err = new Error(message);
    if (data?.details) err.details = data.details;
    throw err;
  }
  return data;
}

export const api = {
  login: (username, password) => request('/auth/login', { method: 'POST', json: true, body: JSON.stringify({ username, password }) }),

  listMedicines: () => request('/medicines'),
  createMedicine: (payload) => request('/medicines', { method: 'POST', json: true, body: JSON.stringify(payload) }),

  nearExpiry: (days = 30) => request(`/medicines/near-expiry?days=${days}`),

  reportSummary: (from, to) => {
    const qs = new URLSearchParams();
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);
    const q = qs.toString();
    return request(`/reports/summary${q ? `?${q}` : ''}`);
  },

  createPurchase: (formData) => request('/transactions/purchase', { method: 'POST', body: formData }),
  createSale: (formData) => request('/transactions/sale', { method: 'POST', body: formData })
  ,
  createPurchaseBatch: (items) => request('/transactions/purchase/batch', { method: 'POST', json: true, body: JSON.stringify({ items }) }),
  createSaleBatch: (items) => request('/transactions/sale/batch', { method: 'POST', json: true, body: JSON.stringify({ items }) })
};
