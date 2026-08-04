import { isPublicPage } from '../config/routes.js';
import { createAuthAdapter } from '../infrastructure/auth/createAuthAdapter.js';
import { createRequireSessionUseCase } from '../domain/use-cases/RequireSessionUseCase.js';

(async function runSessionGuard() {
  if (isPublicPage(window.location.pathname)) {
    return;
  }

  const auth = createAuthAdapter();
  await createRequireSessionUseCase(auth).execute();
})();
