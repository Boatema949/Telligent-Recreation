/**
 * @typedef {{
 *   label: string,
 *   href: string,
 *   icon?: string,
 *   tone?: 'default' | 'danger'
 * }} MenuLink
 */

/**
 * @param {HTMLElement} mount
 * @param {{
 *   title: string,
 *   userName: string,
 *   variant?: 'primary' | 'dark',
 *   showNotifications?: boolean,
 *   notificationsHref?: string,
 *   menuLinks?: MenuLink[],
 *   onLogout?: () => void
 * }} props
 */
export function mountAppHeader(mount, props) {
  if (!mount) return;

  const variantClass =
    props.variant === 'dark'
      ? 'bg-gradient-to-r from-gray-900 to-gray-800'
      : 'bg-[var(--primary-color)]';

  const menuLinks = props.menuLinks ?? [];
  const showNotifications = props.showNotifications !== false;

  mount.innerHTML = `
    <header class="${variantClass} text-white px-4 md:px-8 py-4 flex justify-between items-center shadow-md relative z-50">
      <h1 class="text-base md:text-xl font-bold tracking-wide uppercase">${escapeHtml(props.title)}</h1>
      <div class="flex items-center gap-4 md:gap-6 relative">
        ${
          showNotifications
            ? `
        <div class="relative">
          <button type="button" id="icampus-noti-btn" aria-expanded="false" aria-haspopup="true"
            class="p-1 text-white/90 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/40 rounded">
            <i class="fa-solid fa-bell" aria-hidden="true"></i>
            <span class="sr-only">Notifications</span>
          </button>
          <div id="icampus-noti-menu" role="menu" hidden
            class="absolute right-0 mt-3 w-72 md:w-80 bg-white rounded-lg border border-gray-200 shadow-xl z-50 py-4 text-sm text-center text-gray-500">
            <div class="px-4 pb-2 border-b border-gray-100 flex justify-between items-center text-left">
              <span class="font-bold text-gray-800">Notifications</span>
              <a href="${escapeAttr(props.notificationsHref || 'Notices.html')}" class="text-xs text-[var(--primary-color)] hover:underline font-medium">See all</a>
            </div>
            <div class="px-4 py-4">No new notifications</div>
          </div>
        </div>`
            : ''
        }
        <div class="relative">
          <button type="button" id="icampus-profile-btn" aria-expanded="false" aria-haspopup="true"
            class="flex items-center gap-1.5 text-xs md:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-white/40 rounded py-1">
            <span>${escapeHtml(props.userName)}</span>
            <i class="fa-solid fa-caret-down text-[10px] md:text-xs" aria-hidden="true"></i>
          </button>
          <div id="icampus-profile-menu" role="menu" hidden
            class="absolute right-0 mt-3 w-64 bg-white rounded-lg border border-gray-200 shadow-xl z-50 py-1 text-sm text-gray-700 overflow-hidden">
            ${menuLinks
              .map(
                (link) => `
              <a role="menuitem" href="${escapeAttr(link.href)}"
                data-menu-link="${link.tone === 'danger' ? 'logout' : 'default'}"
                class="flex items-center space-x-3 px-4 py-2.5 ${
                  link.tone === 'danger'
                    ? 'text-red-600 hover:bg-red-50 font-semibold'
                    : 'text-[var(--primary-color)] hover:bg-gray-50'
                } transition">
                ${link.icon ? `<i class="fa-solid ${escapeAttr(link.icon)} w-4 text-center" aria-hidden="true"></i>` : ''}
                <span>${escapeHtml(link.label)}</span>
              </a>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </header>`;

  const notiBtn = mount.querySelector('#icampus-noti-btn');
  const notiMenu = mount.querySelector('#icampus-noti-menu');
  const profileBtn = mount.querySelector('#icampus-profile-btn');
  const profileMenu = mount.querySelector('#icampus-profile-menu');

  const closeAll = () => {
    if (notiMenu) notiMenu.hidden = true;
    if (profileMenu) profileMenu.hidden = true;
    if (notiBtn) notiBtn.setAttribute('aria-expanded', 'false');
    if (profileBtn) profileBtn.setAttribute('aria-expanded', 'false');
  };

  /** @param {HTMLButtonElement} btn @param {HTMLElement} menu */
  const toggle = (btn, menu) => {
    const open = menu.hidden;
    closeAll();
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };

  if (notiBtn && notiMenu) {
    notiBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      toggle(notiBtn, notiMenu);
    });
    notiMenu.addEventListener('click', (event) => event.stopPropagation());
  }

  if (profileBtn && profileMenu) {
    profileBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      toggle(profileBtn, profileMenu);
    });
    profileMenu.addEventListener('click', (event) => event.stopPropagation());
  }

  document.addEventListener('click', closeAll);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAll();
  });

  if (props.onLogout) {
    profileMenu?.querySelector('[data-menu-link="logout"]')?.addEventListener('click', (event) => {
      event.preventDefault();
      props.onLogout?.();
    });
  }
}

/** @param {string} value */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** @param {string} value */
function escapeAttr(value) {
  return escapeHtml(value);
}

/**
 * Upgrade an existing page header by attaching dropdown behavior to known IDs.
 * @param {{
 *   profileBtnId?: string,
 *   profileMenuId?: string,
 *   notiBtnId?: string,
 *   notiMenuId?: string
 * }} [ids]
 */
export function wireLegacyHeaderDropdowns(ids = {}) {
  const profileBtn = document.getElementById(ids.profileBtnId || 'profileBtn');
  const profileMenu = document.getElementById(ids.profileMenuId || 'profileMenu');
  const notiBtn = document.getElementById(ids.notiBtnId || 'notiBtn') ||
    document.getElementById('notification-btn');
  const notiMenu = document.getElementById(ids.notiMenuId || 'notiMenu') ||
    document.getElementById('notificationMenu');

  const closeAll = () => {
    profileMenu?.classList.add('hidden');
    notiMenu?.classList.add('hidden');
    profileBtn?.setAttribute('aria-expanded', 'false');
    notiBtn?.setAttribute('aria-expanded', 'false');
  };

  profileBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    profileMenu?.classList.toggle('hidden');
    notiMenu?.classList.add('hidden');
    profileBtn.setAttribute('aria-expanded', String(!profileMenu?.classList.contains('hidden')));
  });

  notiBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    notiMenu?.classList.toggle('hidden');
    profileMenu?.classList.add('hidden');
    notiBtn.setAttribute('aria-expanded', String(!notiMenu?.classList.contains('hidden')));
  });

  document.addEventListener('click', closeAll);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAll();
  });
}
