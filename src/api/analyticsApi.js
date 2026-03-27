import client from './client';

export const analyticsApi = {
  getMyAnalytics: () => client.get('/api/analytics/me/'),
};
