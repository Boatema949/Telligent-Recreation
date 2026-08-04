import { LOGIN_PAGE } from '../../config/routes.js';

/**
 * @param {import('../ports/AuthPort.js').AuthPort} auth
 * @param {{ loginPath?: string }} [options]
 */
export function createRequireSessionUseCase(auth, options = {}) {
  const loginPath = options.loginPath ?? LOGIN_PAGE;

  return {
    async execute() {
      const session = await auth.getSession();
      if (!session) {
        window.location.href = loginPath;
        return null;
      }
      return session;
    },
  };
}
