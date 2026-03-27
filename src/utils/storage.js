const ACCESS_KEY  = 'civility_access';
const REFRESH_KEY = 'civility_refresh';

export const storage = {
  getAccess:     ()      => localStorage.getItem(ACCESS_KEY),
  getRefresh:    ()      => localStorage.getItem(REFRESH_KEY),
  setTokens:     (a, r)  => { localStorage.setItem(ACCESS_KEY, a); localStorage.setItem(REFRESH_KEY, r); },
  clearTokens:   ()      => { localStorage.removeItem(ACCESS_KEY); localStorage.removeItem(REFRESH_KEY); },
};
