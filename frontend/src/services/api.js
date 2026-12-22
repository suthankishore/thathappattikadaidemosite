const API_BASE = import.meta.env.VITE_API_URL || '';
const inFlightGetRequests = new Map();

async function executeRequest(endpoint, options = {}) {
  const token = localStorage.getItem('tpk_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Network error: unable to reach the server. Please check your connection and try again.');
  }

  if (response.status === 401) {
    // If unauthorized and not already on login, redirect
    if (!window.location.pathname.includes('/login')) {
      localStorage.removeItem('tpk_token');
      localStorage.removeItem('tpk_admin');
      window.location.href = '/login';
    }
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error(
        data.error || 'Too many requests (429). Please wait a moment and try again.'
      );
    }
    const statusLabel = response.statusText ? `: ${response.statusText}` : '';
    const errorMsg = data.error || `Error ${response.status}${statusLabel}`;
    throw new Error(errorMsg);
  }
  return data;
}

function request(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase();

  // Deduplicate simultaneous in-flight GET calls (no automatic retries on failure)
  if (method === 'GET') {
    const existing = inFlightGetRequests.get(endpoint);
    if (existing) {
      return existing;
    }

    const promise = executeRequest(endpoint, options).finally(() => {
      inFlightGetRequests.delete(endpoint);
    });
    inFlightGetRequests.set(endpoint, promise);
    return promise;
  }

  return executeRequest(endpoint, options);
}

export const api = {
  // Auth
  login: (username, password) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  }),
  getMe: () => request('/api/auth/me'),
  changePassword: (current_password, new_password) => request('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ current_password, new_password })
  }),

  // Categories & Products
  getCategories: () => request('/api/categories'),
  createCategory: (data) => request('/api/categories', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/products${query ? `?${query}` : ''}`);
  },
  createProduct: (data) => request('/api/products', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateProduct: (id, data) => request(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  toggleProductStatus: (id, is_active) => request(`/api/products/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active })
  }),

  // Billing
  createBill: (billData) => request('/api/bills', {
    method: 'POST',
    body: JSON.stringify(billData)
  }),
  getBills: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/bills${query ? `?${query}` : ''}`);
  },
  getBill: (id) => request(`/api/bills/${id}`),
  cancelBill: (id, reason) => request(`/api/bills/${id}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  }),

  // Dashboard
  getDashboard: (date) => request(`/api/dashboard${date ? `?date=${date}` : ''}`),

  // Reports
  getSalesReport: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/reports/sales${query ? `?${query}` : ''}`);
  },
  getTopProductsReport: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/reports/top-products${query ? `?${query}` : ''}`);
  },

  // Settings
  getSettings: () => request('/api/settings'),
  updateSettings: (data) => request('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // Health
  checkHealth: () => request('/api/health'),
};
