import client from './client';

export const reportsApi = {
  submitReport: (data) => client.post('/api/reports/', data),
  getReports:   ()     => client.get('/api/reports/all/'),
};
