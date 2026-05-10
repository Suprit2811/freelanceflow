import api from './axios';

export const authAPI = {
  changePassword: (data) => api.put('/auth/change-password', data),
  deactivate: (data) => api.post('/auth/deactivate', data),
};

export const projectAPI = {
  getAll: (params) => api.get('/projects', { params }),
  getOne: (id) => api.get(`/projects/${id}`),
  getMy: (params) => api.get('/projects/my', { params }),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  getBids: (id, params) => api.get(`/projects/${id}/bids`, { params }),
  getTasks: (id) => api.get(`/projects/${id}/tasks`),
  complete: (id) => api.post(`/projects/${id}/complete`),
  cancel: (id) => api.post(`/projects/${id}/cancel`),
};

export const bidAPI = {
  getMy: (params) => api.get('/bids/my', { params }),
  create: (projectId, data) => api.post(`/bids/${projectId}`, data),
  update: (id, data) => api.put(`/bids/${id}`, data),
  delete: (id) => api.delete(`/bids/${id}`),
  accept: (id) => api.post(`/bids/${id}/accept`),
  reject: (id) => api.post(`/bids/${id}/reject`),
};

export const taskAPI = {
  getByProject: (projectId) => api.get(`/tasks/project/${projectId}`),
  create: (projectId, data) => api.post(`/tasks/project/${projectId}`, data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  updateStatus: (id, data) => api.put(`/tasks/${id}/status`, data),
  reorder: (id, data) => api.put(`/tasks/${id}/reorder`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export const reviewAPI = {
  create: (data) => api.post('/reviews', data),
  getByUser: (userId, params) => api.get(`/reviews/user/${userId}`, { params }),
  getByProject: (id) => api.get(`/reviews/project/${id}`),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  deleteAll: () => api.delete('/notifications/clear-all'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
};

export const userAPI = {
  getProfile: (id) => api.get(`/users/profile/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  updateAvatar: (data) => api.put('/users/avatar', data),
  getFreelancers: (params) => api.get('/users/freelancers', { params }),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUser: (id) => api.put(`/admin/users/${id}/toggle`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getProjects: (params) => api.get('/admin/projects', { params }),
  updateProjectStatus: (id, data) => api.put(`/admin/projects/${id}/status`, data),
  getBids: (params) => api.get('/admin/bids', { params }),
  getReviews: (params) => api.get('/admin/reviews', { params }),
};
