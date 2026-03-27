import client from './client';

export const adminApi = {
  getMetrics:       (days = 30)          => client.get(`/api/admin-dashboard/metrics/?days=${days}`),
  getUsers:         (params = {})        => client.get('/api/admin-dashboard/users/', { params }),
  updateUser:       (id, data)           => client.patch(`/api/admin-dashboard/users/${id}/`, data),
  getReports:       (params = {})        => client.get('/api/admin-dashboard/reports/', { params }),
  updateReport:     (id, status)         => client.patch(`/api/admin-dashboard/reports/${id}/`, { status }),
  getModerationLogs:(params = {})        => client.get('/api/admin-dashboard/moderation-logs/', { params }),
};
