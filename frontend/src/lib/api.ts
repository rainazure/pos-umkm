import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 detik timeout maksimum
});

// Request interceptor: tambahkan token dan request ID
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  // Tambahkan request ID untuk tracing
  config.headers['X-Request-Id'] = generateRequestId();

  return config;
});

// Response interceptor: handle 401 dan error
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        // Hapus token dan redirect ke login
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');

        // Jangan redirect jika sudah di halaman login
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }

    // Handle timeout
    if (error.code === 'ECONNABORTED') {
      console.error('[API] Request timeout - server tidak merespons dalam 30 detik');
    }

    return Promise.reject(error);
  },
);

/**
 * Generate random request ID untuk tracing
 */
function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Catatan keamanan CSRF:
 * Aplikasi ini menggunakan JWT Bearer token (bukan cookie session),
 * sehingga tidak rentan terhadap serangan CSRF.
 * Token dikirim melalui header Authorization, yang tidak otomatis
 * disertakan oleh browser pada cross-origin request.
 */

export default api;
