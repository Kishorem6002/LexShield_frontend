import client from './client';

export const postsApi = {
  getFeed:       (page = 1)  => client.get(`/api/posts/?page=${page}`),
  getMyPosts:    ()          => client.get('/api/posts/my/'),
  getUserPosts:  (username)  => client.get(`/api/posts/user/${username}/`),
  getPost:       (id)        => client.get(`/api/posts/${id}/`),
  createPost:    (form)      => client.post('/api/posts/', form),
  deletePost:    (id)        => client.delete(`/api/posts/${id}/`),
  getComments:   (postId)    => client.get(`/api/comments/?post_id=${postId}`),
  addComment:    (data)      => client.post('/api/comments/', data),
  likePost:      (postId)    => client.post(`/api/interactions/like/${postId}/`),
  followUser:    (userId)    => client.post(`/api/interactions/follow/${userId}/`),
};
