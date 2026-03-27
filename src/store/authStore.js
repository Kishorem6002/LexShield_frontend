import { create } from 'zustand';
import { storage } from '../utils/storage';
import { authApi } from '../api/authApi';

const useAuthStore = create((set) => ({
  user:            null,
  isAuthenticated: !!storage.getAccess(),
  initialized:     false,   // true once fetchMe has run at least once
  loading:         false,
  error:           null,

  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.login(credentials);
      const { access, refresh } = res.data;
      storage.setTokens(access, refresh);
      const me = await authApi.me();
      set({ user: me.data.data, isAuthenticated: true, loading: false, initialized: true });
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.response?.data?.non_field_errors?.[0] ||
        'Login failed. Check your credentials.';
      set({ error: msg, loading: false });
    }
  },

  adminLogin: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.adminLogin(credentials);
      const { access, refresh, user } = res.data.data;
      storage.setTokens(access, refresh);
      set({ user, isAuthenticated: true, loading: false, initialized: true });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.detail ||
        'Access denied. Admin credentials required.';
      set({ error: msg, loading: false });
    }
  },

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      await authApi.register(data);
      set({ loading: false });
      return true;
    } catch (err) {
      const errors = err?.response?.data?.errors;
      let msg = err?.response?.data?.message || 'Registration failed.';
      if (errors && typeof errors === 'object') {
        msg = Object.entries(errors)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ');
      }
      set({ error: msg, loading: false });
      return false;
    }
  },

  logout: async () => {
    try {
      const refresh = storage.getRefresh();
      if (refresh) await authApi.logout(refresh);
    } catch (_) {}
    storage.clearTokens();
    set({ user: null, isAuthenticated: false, initialized: true });
  },

  fetchMe: async () => {
    if (!storage.getAccess()) {
      set({ user: null, isAuthenticated: false, initialized: true });
      return;
    }
    try {
      const res = await authApi.me();
      set({ user: res.data.data, isAuthenticated: true, initialized: true });
    } catch (_) {
      storage.clearTokens();
      set({ user: null, isAuthenticated: false, initialized: true });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
