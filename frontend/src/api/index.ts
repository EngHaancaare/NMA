import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('nams_auth');
      if (raw) {
        const data = JSON.parse(raw);
        if (data?.isAuthenticated) {
          config.headers.Authorization = `Bearer ${data.user?.username}`;
        }
      }
    } catch { /* ignore */ }
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('nams_auth');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const devicesApi = {
  list: (params?: Record<string, string>) => api.get('/devices/', { params }),
  get: (id: number) => api.get(`/devices/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/devices/', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/devices/${id}/`, data),
  delete: (id: number) => api.delete(`/devices/${id}/`),
  byType: () => api.get('/devices/by_type/'),
  stats: () => api.get('/devices/stats/'),
};

export const locationsApi = {
  list: (params?: Record<string, string>) => api.get('/locations/', { params }),
  get: (id: number) => api.get(`/locations/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/locations/', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/locations/${id}/`, data),
  delete: (id: number) => api.delete(`/locations/${id}/`),
  tree: () => api.get('/locations/tree/'),
};

export const networkApi = {
  connections: {
    list: (params?: Record<string, string>) => api.get('/connections/', { params }),
    get: (id: number) => api.get(`/connections/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/connections/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/connections/${id}/`, data),
    delete: (id: number) => api.delete(`/connections/${id}/`),
    check: (source: number, target: number) => api.get('/connections/check/', { params: { source_device: source, target_device: target } }),
  },
};

export const eventsApi = {
  list: (params?: Record<string, string>) => api.get('/events/', { params }),
  get: (id: number) => api.get(`/events/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/events/', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/events/${id}/`, data),
  delete: (id: number) => api.delete(`/events/${id}/`),
  summary: () => api.get('/events/summary/'),
};

export const usersApi = {
  list: (params?: Record<string, string>) => api.get('/users/', { params }),
  get: (id: number) => api.get(`/users/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/users/', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/users/${id}/`, data),
  delete: (id: number) => api.delete(`/users/${id}/`),
};

export const backupsApi = {
  list: (params?: Record<string, string>) => api.get('/backups/', { params }),
  get: (id: number) => api.get(`/backups/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/backups/', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/backups/${id}/`, data),
  delete: (id: number) => api.delete(`/backups/${id}/`),
  download: (id: number) => api.get(`/backups/${id}/`, { responseType: 'blob' }),
};

export const wirelessApi = {
  controllers: {
    list: (params?: Record<string, string>) => api.get('/controllers/', { params }),
    get: (id: number) => api.get(`/controllers/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/controllers/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/controllers/${id}/`, data),
    delete: (id: number) => api.delete(`/controllers/${id}/`),
  },
  accessPoints: {
    list: (params?: Record<string, string>) => api.get('/access-points/', { params }),
    get: (id: number) => api.get(`/access-points/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/access-points/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/access-points/${id}/`, data),
    delete: (id: number) => api.delete(`/access-points/${id}/`),
  },
  ssids: {
    list: (params?: Record<string, string>) => api.get('/ssids/', { params }),
    get: (id: number) => api.get(`/ssids/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/ssids/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/ssids/${id}/`, data),
    delete: (id: number) => api.delete(`/ssids/${id}/`),
  },
};

export const vpnApi = {
  servers: {
    list: (params?: Record<string, string>) => api.get('/servers/', { params }),
    get: (id: number) => api.get(`/servers/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/servers/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/servers/${id}/`, data),
    delete: (id: number) => api.delete(`/servers/${id}/`),
  },
  sites: {
    list: (params?: Record<string, string>) => api.get('/sites/', { params }),
    get: (id: number) => api.get(`/sites/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/sites/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/sites/${id}/`, data),
    delete: (id: number) => api.delete(`/sites/${id}/`),
  },
  ipsec: {
    list: (params?: Record<string, string>) => api.get('/ipsec/', { params }),
    get: (id: number) => api.get(`/ipsec/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/ipsec/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/ipsec/${id}/`, data),
    delete: (id: number) => api.delete(`/ipsec/${id}/`),
    stats: () => api.get('/ipsec/stats/'),
  },
};

export const telephonyApi = {
  systems: {
    list: (params?: Record<string, string>) => api.get('/systems/', { params }),
    get: (id: number) => api.get(`/systems/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/systems/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/systems/${id}/`, data),
    delete: (id: number) => api.delete(`/systems/${id}/`),
  },
  phones: {
    list: (params?: Record<string, string>) => api.get('/phones/', { params }),
    get: (id: number) => api.get(`/phones/${id}/`),
    create: (data: Record<string, unknown>) => api.post('/phones/', data),
    update: (id: number, data: Record<string, unknown>) => api.put(`/phones/${id}/`, data),
    delete: (id: number) => api.delete(`/phones/${id}/`),
  },
};

export const tpLinksApi = {
  list: (params?: Record<string, string>) => api.get('/tplinks/', { params }),
  get: (id: number) => api.get(`/tplinks/${id}/`),
  create: (data: Record<string, unknown>) => api.post('/tplinks/', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/tplinks/${id}/`, data),
  delete: (id: number) => api.delete(`/tplinks/${id}/`),
  stats: () => api.get('/tplinks/stats/'),
};

export default api;
