import { api } from './client';

export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
};

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
};

export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview'),
  getDailyVolume: (days = 14) => api.get(`/analytics/daily-volume?days=${days}`),
  getRoutePopularity: () => api.get('/analytics/route-popularity'),
  getPeakHours: () => api.get('/analytics/peak-hours'),
  getIncidentBreakdown: () => api.get('/analytics/incidents-breakdown'),
  getFleetUtilization: () => api.get('/analytics/fleet-utilization'),
};

export const notificationsApi = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.del(`/notifications/${id}`),
  create: (data) => api.post('/notifications', data),
};

