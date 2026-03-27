import { create } from 'zustand';
import { notificationsApi } from '../api/notificationsApi';

const useNotificationStore = create((set) => ({
  notifications: [],
  unreadCount:   0,

  fetch: () => {
    return notificationsApi.getAll()
      .then((res) => {
        const list = res.data.data || [];
        set({ notifications: list, unreadCount: list.filter(n => !n.is_read).length });
      })
      .catch(() => {});
  },

  markAllRead: async () => {
    try {
      await notificationsApi.markAllRead();
      set((s) => ({
        notifications: s.notifications.map(n => ({ ...n, is_read: true })),
        unreadCount: 0,
      }));
    } catch (_) {}
  },
}));

export default useNotificationStore;
