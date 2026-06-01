import { api } from './client';

export const usersApi = {
  getAll: (role) => api.get(`/users${role ? `?role=${role}` : ''}`),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.del(`/users/${id}`),
};

export const studentProfilesApi = {
  getAll: () => api.get('/student-profiles'),
  getById: (userId) => api.get(`/student-profiles/${userId}`),
  create: (data) => api.post('/student-profiles', data),
  update: (userId, data) => api.put(`/student-profiles/${userId}`, data),
  delete: (userId) => api.del(`/student-profiles/${userId}`),
};

export const driverProfilesApi = {
  getAll: () => api.get('/driver-profiles'),
  getById: (userId) => api.get(`/driver-profiles/${userId}`),
  create: (data) => api.post('/driver-profiles', data),
  update: (userId, data) => api.put(`/driver-profiles/${userId}`, data),
  delete: (userId) => api.del(`/driver-profiles/${userId}`),
};

export const routesApi = {
  getAll: () => api.get('/routes'),
  getById: (id) => api.get(`/routes/${id}`),
  create: (data) => api.post('/routes', data),
  update: (id, data) => api.put(`/routes/${id}`, data),
  delete: (id) => api.del(`/routes/${id}`),
  getStops: (id) => api.get(`/routes/${id}/stops`),
  getSubscriptions: (id) => api.get(`/routes/${id}/subscriptions`),
};

export const stopsApi = {
  getAll: () => api.get('/stops'),
  getById: (id) => api.get(`/stops/${id}`),
  create: (data) => api.post('/stops', data),
  update: (id, data) => api.put(`/stops/${id}`, data),
  delete: (id) => api.del(`/stops/${id}`),
};

export const routeStopsApi = {
  getAll: () => api.get('/route-stops'),
  getById: (id) => api.get(`/route-stops/${id}`),
  create: (data) => api.post('/route-stops', data),
  update: (id, data) => api.put(`/route-stops/${id}`, data),
  delete: (id) => api.del(`/route-stops/${id}`),
};

export const schedulesApi = {
  getAll: () => api.get('/schedules'),
  getById: (id) => api.get(`/schedules/${id}`),
  create: (data) => api.post('/schedules', data),
  update: (id, data) => api.put(`/schedules/${id}`, data),
  delete: (id) => api.del(`/schedules/${id}`),
};

export const busesApi = {
  getAll: () => api.get('/buses'),
  getById: (id) => api.get(`/buses/${id}`),
  create: (data) => api.post('/buses', data),
  update: (id, data) => api.put(`/buses/${id}`, data),
  delete: (id) => api.del(`/buses/${id}`),
  getAssignment: (id) => api.get(`/buses/${id}/assignment`),
};

export const busAssignmentsApi = {
  getAll: () => api.get('/bus-assignments'),
  getById: (id) => api.get(`/bus-assignments/${id}`),
  create: (data) => api.post('/bus-assignments', data),
  update: (id, data) => api.put(`/bus-assignments/${id}`, data),
  delete: (id) => api.del(`/bus-assignments/${id}`),
  getByBus: (busId) => api.get(`/bus-assignments/bus/${busId}/history`),
};

export const affectationsApi = {
  getActive: () => api.get('/affectations'),
  getHistory: () => api.get('/affectations/history'),
  getById: (id) => api.get(`/affectations/${id}`),
  create: (data) => api.post('/affectations', data),
  update: (id, data) => api.put(`/affectations/${id}`, data),
  archive: (id, reason) => api.patch(`/affectations/${id}/archive`, { reason }),
  delete: (id) => api.del(`/affectations/${id}`),
  getByRoute: (routeId) => api.get(`/affectations/by-route/${routeId}`),
};

export const subscriptionsApi = {
  getAll: () => api.get('/student-subscriptions'),
  getById: (id) => api.get(`/student-subscriptions/${id}`),
  create: (data) => api.post('/student-subscriptions', data),
  update: (id, data) => api.put(`/student-subscriptions/${id}`, data),
  delete: (id) => api.del(`/student-subscriptions/${id}`),
  getByStudent: (studentId) => api.get(`/student-subscriptions/student/${studentId}/history`),
  activate: (id) => api.patch(`/student-subscriptions/${id}/activate`),
  deactivate: (id) => api.patch(`/student-subscriptions/${id}/deactivate`),
  approve: (id) => api.patch(`/student-subscriptions/${id}/approve`),
  reject: (id) => api.patch(`/student-subscriptions/${id}/reject`),
};

export const tripsApi = {
  getAll: () => api.get('/trips'),
  getById: (id) => api.get(`/trips/${id}`),
  create: (data) => api.post('/trips', data),
  update: (id, data) => api.put(`/trips/${id}`, data),
  delete: (id) => api.del(`/trips/${id}`),
  getIncidents: (id) => api.get(`/trips/${id}/incidents`),
};

export const incidentsApi = {
  getAll: () => api.get('/incidents'),
  getById: (id) => api.get(`/incidents/${id}`),
  create: (data) => api.post('/incidents', data),
  update: (id, data) => api.put(`/incidents/${id}`, data),
  delete: (id) => api.del(`/incidents/${id}`),
  updateStatus: (id, status) => api.patch(`/incidents/${id}/status`, { status }),
};
