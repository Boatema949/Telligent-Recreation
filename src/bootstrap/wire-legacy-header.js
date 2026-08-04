/**
 * Optional bootstrap: wire dropdown behavior for legacy headers that use
 * profileBtn/profileMenu and notiBtn/notiMenu IDs.
 */
import { wireLegacyHeaderDropdowns } from '../presentation/components/AppHeader.js';

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('profileBtn') || document.getElementById('notification-btn')) {
    wireLegacyHeaderDropdowns();
  }
});
