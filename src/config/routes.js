/** Pages that do not require authentication. */
export const PUBLIC_PAGES = new Set([
  'Index Recreation.html',
  'Recover Password.html',
  'Authenticate.html',
]);

export const LOGIN_PAGE = 'Index Recreation.html';

/**
 * @param {string} pathname
 * @returns {boolean}
 */
export function isPublicPage(pathname) {
  const file = decodeURIComponent(pathname.split('/').pop() || '');
  if (!file || file === 'index.html') return true;
  return PUBLIC_PAGES.has(file);
}

/**
 * @returns {string}
 */
export function currentPageName() {
  return decodeURIComponent(window.location.pathname.split('/').pop() || '');
}
