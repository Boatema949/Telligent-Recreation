import { createAuthAdapter } from '../infrastructure/auth/createAuthAdapter.js';
import { createRequireSessionUseCase } from '../domain/use-cases/RequireSessionUseCase.js';

/**
 * @typedef {import('../domain/ports/AuthPort.js').AuthPort} AuthPort
 * @typedef {import('../domain/entities/Session.js').SessionUser} SessionUser
 */

/**
 * @param {{
 *   requireAuth?: boolean,
 *   loginPath?: string,
 *   onReady: (ctx: { auth: AuthPort, session: SessionUser|null }) => (Promise<void>|void)
 * }} config
 */
export async function initPage(config) {
  const auth = createAuthAdapter();
  /** @type {SessionUser|null} */
  let session = null;

  if (config.requireAuth !== false) {
    session = await createRequireSessionUseCase(auth, { loginPath: config.loginPath }).execute();
    if (!session) return;
  }

  await config.onReady({ auth, session });
}

export { createAuthAdapter } from '../infrastructure/auth/createAuthAdapter.js';
export { createMockStudentRepository } from '../infrastructure/repositories/MockStudentRepository.js';
export { createSearchStudentsUseCase } from '../domain/use-cases/SearchStudentsUseCase.js';
export { createLoginUseCase } from '../domain/use-cases/LoginUseCase.js';
export { createRequireSessionUseCase } from '../domain/use-cases/RequireSessionUseCase.js';
