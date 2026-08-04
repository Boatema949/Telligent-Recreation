import { createHttpAuthAdapter } from './HttpAuthAdapter.js';
import { createMockAuthAdapter } from './MockAuthAdapter.js';

/**
 * @returns {import('../../domain/ports/AuthPort.js').AuthPort}
 */
export function createAuthAdapter() {
  const apiBase =
    location.protocol.startsWith('http') && location.host
      ? `${location.protocol}//${location.host}`
      : 'http://127.0.0.1:8000';

  const http = createHttpAuthAdapter(apiBase);
  const mock = createMockAuthAdapter();

  return {
    async login(userId, password) {
      try {
        return await http.login(userId, password);
      } catch {
        return mock.login(userId, password);
      }
    },

    async getSession() {
      try {
        const session = await http.getSession();
        if (session) return session;
      } catch {
        // fall through to mock session
      }
      return mock.getSession();
    },

    async logout() {
      try {
        await http.logout();
      } catch {
        // noop
      }
      await mock.logout();
    },
  };
}
