import client from './client';

export const moderationApi = {
  moderateText:       (data) => client.post('/api/moderation/text/', data),
  moderateImage:      (form) => client.post('/api/moderation/image/', form),
  moderateVideo:      (form) => client.post('/api/moderation/video/', form),
  moderateAudio:      (form) => client.post('/api/moderation/audio/', form),
  moderateMultimodal: (form) => client.post('/api/moderation/multimodal/', form),
  getLogs:            (page = 1) => client.get(`/api/moderation/logs/?page=${page}`),
};
