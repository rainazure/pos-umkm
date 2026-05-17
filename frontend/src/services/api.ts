import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data: { email: string; password: string; name: string; tenantName: string; tenantSlug?: string; phone?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// Products
export const productsApi = {
  list: (params?: { page?: number; limit?: number; search?: string; category?: string }) =>
    api.get('/products', { params }),
  get: (id: string) => api.get(`/products/${id}`),
  create: (data: Partial<import('../types').Product>) => api.post('/products', data),
  update: (id: string, data: Partial<import('../types').Product>) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  categories: () => api.get('/products/categories/list'),
  createCategory: (data: { name: string; parentId?: string }) => api.post('/products/categories', data),
};

// Transactions
export const transactionsApi = {
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/transactions', { params }),
  get: (id: string) => api.get(`/transactions/${id}`),
  create: (data: any) => api.post('/transactions', data),
  receipt: (id: string) => api.get(`/transactions/${id}/receipt`, { responseType: 'text' }),
  refund: (id: string) => api.post(`/transactions/${id}/refund`),
};

// Promos
export const promosApi = {
  list: () => api.get('/promos'),
  create: (data: Partial<import('../types').Promo>) => api.post('/promos', data),
  update: (id: string, data: Partial<import('../types').Promo>) => api.put(`/promos/${id}`, data),
  delete: (id: string) => api.delete(`/promos/${id}`),
  validate: (code: string, subtotal: number) => api.post('/promos/validate', { code, subtotal }),
};

// Invoices
export const invoicesApi = {
  list: () => api.get('/invoices'),
  create: (data: any) => api.post('/invoices', data),
  get: (id: string) => api.get(`/invoices/${id}`),
  sendWhatsApp: (id: string) => api.post(`/invoices/${id}/send-whatsapp`),
};

// Public
export const publicApi = {
  getTenant: (slug: string) => api.get(`/public/${slug}`),
  getProducts: (slug: string, params?: any) => api.get(`/public/${slug}/products`, { params }),
  checkout: (slug: string, data: any) => api.post(`/public/${slug}/checkout`, data),
};

// QRIS
export const paymentsApi = {
  createQris: (data: { amount: number; orderId: string; customerEmail?: string }) =>
    api.post('/payments/qris/create', data),
};

export default api;
