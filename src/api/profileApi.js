import client from './client';

export const profileApi = {
  getMyProfile:    ()         => client.get('/api/profiles/me/'),
  updateMyProfile: (form)     => client.patch('/api/profiles/me/', form),
  getUserProfile:  (username) => client.get(`/api/profiles/user/${username}/`),
};
