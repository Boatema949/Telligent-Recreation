/**
 * @param {string} apiBase
 * @returns {import('../../domain/ports/AuthPort.js').AuthPort}
 */
export function createHttpAuthAdapter(apiBase) {
  return {
    async login(userId, password) {
      const response = await fetch(`${apiBase}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, password }),
        credentials: 'include',
      });

      const data = await parseJson(response);
      if (!response.ok) {
        throw new Error((data && data.message) || `Login failed (${response.status})`);
      }

      return { redirect: (data && data.redirect) || 'Switchboard recreation.html' };
    },

    async getSession() {
      const response = await fetch(`${apiBase}/api/session`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });

      if (!response.ok) return null;

      const data = await parseJson(response);
      if (!data || !data.user) return null;

      return {
        username: data.user.id || data.user.username || '',
        name: data.user.name,
        email: data.user.email,
      };
    },

    async logout() {
      await fetch(`${apiBase}/api/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    },
  };
}

/**
 * @param {Response} response
 * @returns {Promise<Record<string, unknown>|null>}
 */
async function parseJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
