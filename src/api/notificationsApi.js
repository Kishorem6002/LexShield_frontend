import client from './client';

export const notificationsApi = {
  getAll:    () => client.get('/api/notifications/'),
  markAllRead: () => client.post('/api/notifications/read-all/'),
};
