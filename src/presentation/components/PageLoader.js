/**
 * @param {HTMLElement} mount
 * @param {{ message?: string }} [props]
 */
export function showPageLoader(mount, props = {}) {
  if (!mount) return;
  mount.hidden = false;
  mount.setAttribute('aria-busy', 'true');
  mount.innerHTML = `
    <div class="icampus-page-loader" role="status" aria-live="polite">
      <div class="icampus-page-loader__spinner" aria-hidden="true"></div>
      <p>${props.message || 'Loading…'}</p>
    </div>`;
}

/** @param {HTMLElement} mount */
export function hidePageLoader(mount) {
  if (!mount) return;
  mount.hidden = true;
  mount.removeAttribute('aria-busy');
  mount.innerHTML = '';
}

/**
 * @param {() => (Promise<void>|void)} task
 * @param {HTMLElement} [mount]
 */
export async function withPageLoader(task, mount) {
  const target = mount || document.getElementById('icampus-page-loader');
  if (target) showPageLoader(target);
  try {
    await task();
  } finally {
    if (target) hidePageLoader(target);
  }
}
