const AUTH_KEY = 'icampus-mock-auth';

/**
 * @returns {import('../../domain/ports/AuthPort.js').AuthPort}
 */
export function createMockAuthAdapter() {
  return {
    async login(userId, password) {
      if (window.MockApi && typeof window.MockApi.mockLogin === 'function') {
        await window.MockApi.mockLogin(userId, password);
        return { redirect: 'Switchboard recreation.html' };
      }

      if (!userId || !password) {
        throw new Error('Username and password are required.');
      }

      const user = { username: userId, loggedAt: new Date().toISOString() };
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      return { redirect: 'Switchboard recreation.html' };
    },

    async getSession() {
      if (window.MockApi && typeof window.MockApi.mockCheckSession === 'function') {
        return window.MockApi.mockCheckSession();
      }

      try {
        const raw = localStorage.getItem(AUTH_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && parsed.username ? parsed : null;
      } catch {
        return null;
      }
    },

    async logout() {
      if (window.MockApi && typeof window.MockApi.mockLogout === 'function') {
        await window.MockApi.mockLogout();
        return;
      }
      localStorage.removeItem(AUTH_KEY);
    },
  };
}
