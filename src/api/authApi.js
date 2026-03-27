import client from './client';

export const authApi = {
  register:   (data)    => client.post('/api/auth/register/', data),
  login:      (data)    => client.post('/api/auth/login/', data),
  adminLogin: (data)    => client.post('/api/auth/admin-login/', data),
  refresh:    (refresh) => client.post('/api/auth/refresh/', { refresh }),
  logout:     (refresh) => client.post('/api/auth/logout/', { refresh }),
  me:         ()        => client.get('/api/auth/me/'),
};
