import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to automatically add JWT Bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('parkease_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle global errors (e.g. 401 token expiration)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect on login/register attempt failures
      const isAuthUrl = error.config.url.includes('/auth/login') || error.config.url.includes('/auth/register');
      if (!isAuthUrl) {
        localStorage.removeItem('parkease_token');
        localStorage.removeItem('parkease_user');
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/users/me', data),
  addVehicle: (data) => api.post('/users/vehicles', data),
  getCustomerDashboardStats: () => api.get('/users/dashboard/stats'),
};

export const locationsApi = {
  getAll: (params) => api.get('/locations', { params }),
  getById: (id, params) => api.get(`/locations/${id}`, { params }),
  create: (data) => api.post('/admin/locations', data),
  update: (id, data) => api.put(`/admin/locations/${id}`, data),
  delete: (id) => api.delete(`/admin/locations/${id}`),
};

export const slotsApi = {
  getForLocation: (locationId, params) => api.get(`/locations/${locationId}/slots`, { params }),
  checkAvailability: (slotId, params) => api.get(`/slots/${slotId}/availability`, { params }),
  add: (locationId, data) => api.post(`/admin/locations/${locationId}/slots`, data),
  update: (slotId, data) => api.put(`/admin/slots/${slotId}`, data),
  delete: (slotId) => api.delete(`/admin/slots/${slotId}`),
};

export const bookingsApi = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/my'),
  getById: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
  getAllAdmin: (params) => api.get('/admin/bookings', { params }),
};

export const adminApi = {
  getStats: () => api.get('/admin/dashboard/stats'),
  getCustomers: (params) => api.get('/admin/customers', { params }),
  updateCustomerStatus: (id, active) => api.patch(`/admin/customers/${id}/status`, { active }),
};

export const notificationsApi = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/mark-all-read'),
};

export const reviewsApi = {
  getForLocation: (locationId) => api.get(`/locations/${locationId}/reviews`),
  addReview: (locationId, data) => api.post(`/locations/${locationId}/reviews`, data),
};

export const operatorApi = {
  verify: (ref) => api.get(`/operator/verify/${ref}`),
  confirmEntry: (ref) => api.post(`/operator/entry/${ref}`),
  confirmExit: (ref) => api.post(`/operator/exit/${ref}`),
  getActiveVehicles: () => api.get('/operator/active-vehicles'),
};

export default api;
