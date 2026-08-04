// Centralized Functionality for Telligent Recreation System
// All page-specific functions and interactive elements

const App = {
  initialized: false,
  toastRootId: 'app-toast-root',

  async login(userId, password) {
    if (userId && password) {
      localStorage.setItem('currentUser', JSON.stringify(MockData.currentUser));
      this.persistPreference('lastUser', userId);
      return { success: true, redirect: 'switchboard.html' };
    }
    return { success: false, message: 'Invalid credentials' };
  },

  logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
  },

  checkSession() {
    const session = localStorage.getItem('currentUser');
    return session ? JSON.parse(session) : null;
  },

  setupSearch(searchInputId, itemSelector, emptyStateId = null) {
    const searchInput = document.getElementById(searchInputId);
    if (!searchInput) return;

    const searchBar = searchInput.closest('.relative');
    const searchButton = searchBar?.querySelector('button');
    const clearButton = searchBar?.querySelector('[data-clear-search]');

    const applySearch = () => {
      const query = searchInput.value.toLowerCase().trim();
      const items = document.querySelectorAll(itemSelector);
      let visibleCount = 0;

      items.forEach((item) => {
        const text = item.textContent.toLowerCase();
        const isVisible = text.includes(query);
        item.style.display = isVisible ? '' : 'none';
        if (isVisible) visibleCount++;
      });

      if (emptyStateId) {
        const emptyState = document.getElementById(emptyStateId);
        if (emptyState) {
          emptyState.classList.toggle('hidden', visibleCount > 0 || query === '');
        }
      }

      if (clearButton) {
        clearButton.classList.toggle('hidden', !searchInput.value);
      }
    };

    searchInput.addEventListener('input', applySearch);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applySearch();
        this.showToast('Search updated', 'info');
      }
      if (e.key === 'Escape') {
        searchInput.value = '';
        applySearch();
      }
    });

    if (searchButton) {
      searchButton.addEventListener('click', (e) => {
        e.preventDefault();
        applySearch();
        searchInput.focus();
        this.showToast('Search updated', 'info');
      });
    }

    if (clearButton) {
      clearButton.addEventListener('click', (e) => {
        e.preventDefault();
        searchInput.value = '';
        applySearch();
        searchInput.focus();
      });
    }

    applySearch();
  },

  bindSafeActions() {
    document.querySelectorAll('a[href="#"], button[data-action="coming-soon"]').forEach((element) => {
      element.addEventListener('click', (e) => {
        if (element.id === 'navbar-back') {
          e.preventDefault();
          if (window.history.length > 1) {
            window.history.back();
          } else {
            window.location.href = 'switchboard.html';
          }
          return;
        }

        e.preventDefault();
        this.showToast('This module is ready for the next phase of implementation.', 'info');
      });
    });
  },

  setupPasswordToggle(inputId, toggleId) {
    const input = document.getElementById(inputId);
    const toggle = document.getElementById(toggleId);
    if (!input || !toggle) return;

    const label = toggle.querySelector('span') || toggle;

    toggle.addEventListener('click', () => {
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(isHidden));
      label.textContent = isHidden ? 'Hide' : 'Show';
    });
  },

  setupDropdowns() {
    const notificationBtn = document.getElementById('notification-btn');
    const notificationMenu = document.getElementById('notification-menu');
    const notificationContent = document.getElementById('notification-content');
    const profileBtn = document.getElementById('profile-btn');
    const profileMenu = document.getElementById('profile-menu');

    const setMenuState = (button, menu, isOpen) => {
      if (button) {
        button.setAttribute('aria-expanded', String(isOpen));
      }
      if (menu) {
        menu.classList.toggle('hidden', !isOpen);
      }
    };

    const renderNotifications = () => {
      if (!notificationContent) return;
      const notifications = (MockData.notifications || []).slice();
      const unreadCount = notifications.filter((n) => !n.read).length;
      const badge = document.getElementById('notification-badge');
      if (badge) {
        badge.classList.toggle('hidden', unreadCount === 0);
      }
      if (!notifications.length) {
        notificationContent.innerHTML = '<p class="text-sm text-slate-500">No notifications right now.</p>';
        return;
      }
      notificationContent.innerHTML = notifications.map((item) => `
        <div class="rounded-lg border border-slate-200 p-3 ${item.read ? 'bg-slate-50' : 'bg-white'}">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="font-semibold text-slate-800">${item.title}</p>
              <p class="text-xs text-slate-500 mt-1">${item.message}</p>
            </div>
            ${item.read ? '<span class="text-[11px] text-slate-400">Read</span>' : '<span class="text-[11px] font-semibold text-emerald-600">New</span>'}
          </div>
        </div>
      `).join('');
    };

    const markAllAsRead = () => {
      MockData.notifications = (MockData.notifications || []).map((item) => ({ ...item, read: true }));
      renderNotifications();
      this.showToast('Notifications marked as read', 'success');
      this.persistPreference('notificationsRead', true);
    };

    const ensureNotificationActions = () => {
      if (!notificationContent) return;
      if (notificationContent.querySelector('[data-action="mark-read"]')) return;
      const actions = document.createElement('div');
      actions.className = 'mt-3 flex items-center justify-between border-t border-slate-200 pt-3';
      actions.innerHTML = `
        <button type="button" data-action="mark-read" class="text-sm font-semibold text-slate-600 hover:text-slate-900">Mark all as read</button>
        <a href="notices.html" class="text-sm font-semibold text-emerald-700 hover:text-emerald-800">View all</a>
      `;
      notificationContent.appendChild(actions);
      notificationContent.querySelector('[data-action="mark-read"]').addEventListener('click', (e) => {
        e.preventDefault();
        markAllAsRead();
      });
    };

    if (notificationBtn && notificationMenu) {
      notificationBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = notificationMenu.classList.contains('hidden');
        this.closeOtherDropdowns('notification-menu');
        setMenuState(notificationBtn, notificationMenu, isOpen);
        if (isOpen) {
          renderNotifications();
          ensureNotificationActions();
        }
      });
    }

    if (profileBtn && profileMenu) {
      profileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = profileMenu.classList.contains('hidden');
        this.closeOtherDropdowns('profile-menu');
        setMenuState(profileBtn, profileMenu, isOpen);
      });
    }

    document.addEventListener('click', (e) => {
      if (notificationMenu && !notificationMenu.contains(e.target) && !notificationBtn?.contains(e.target)) {
        setMenuState(notificationBtn, notificationMenu, false);
      }
      if (profileMenu && !profileMenu.contains(e.target) && !profileBtn?.contains(e.target)) {
        setMenuState(profileBtn, profileMenu, false);
      }
    });

    if (notificationMenu) {
      notificationMenu.addEventListener('click', (e) => e.stopPropagation());
    }
    if (profileMenu) {
      profileMenu.addEventListener('click', (e) => e.stopPropagation());
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setMenuState(notificationBtn, notificationMenu, false);
        setMenuState(profileBtn, profileMenu, false);
      }
    });

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.logout());
    }

    renderNotifications();
  },

  closeOtherDropdowns(exceptId) {
    const notificationMenu = document.getElementById('notification-menu');
    const profileMenu = document.getElementById('profile-menu');
    const notificationBtn = document.getElementById('notification-btn');
    const profileBtn = document.getElementById('profile-btn');

    if (notificationMenu && notificationMenu.id !== exceptId) {
      notificationMenu.classList.add('hidden');
      if (notificationBtn) notificationBtn.setAttribute('aria-expanded', 'false');
    }
    if (profileMenu && profileMenu.id !== exceptId) {
      profileMenu.classList.add('hidden');
      if (profileBtn) profileBtn.setAttribute('aria-expanded', 'false');
    }
  },

  setActiveNavItem() {
    const navLinks = document.querySelectorAll('#sidebar-nav a[href]');
    const currentPage = window.location.pathname.split('/').pop() || 'switchboard.html';
    const currentSlug = currentPage.replace(/\.html$/i, '');

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const hrefPage = href.split('/').pop() || href;
      const hrefSlug = hrefPage.replace(/\.html$/i, '');
      const isCurrent = hrefPage === currentPage || currentSlug === hrefSlug || currentPage.startsWith(hrefSlug);
      link.classList.toggle('is-active', isCurrent);
      link.setAttribute('aria-current', isCurrent ? 'page' : 'false');
    });
  },

  setupMobileNavigation() {
    const toggle = document.getElementById('mobile-nav-toggle');
    const sidebar = document.getElementById('sidebar-container');
    const overlay = document.getElementById('sidebar-overlay');

    if (!toggle || !sidebar) return;

    const closeSidebar = () => {
      sidebar.classList.remove('is-visible');
      document.body.classList.remove('mobile-nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    const openSidebar = () => {
      sidebar.classList.add('is-visible');
      document.body.classList.add('mobile-nav-open');
      toggle.setAttribute('aria-expanded', 'true');
    };

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (sidebar.classList.contains('is-visible')) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });

    if (overlay) {
      overlay.addEventListener('click', closeSidebar);
    }

    document.addEventListener('click', (e) => {
      if (window.innerWidth < 1024 && sidebar.classList.contains('is-visible') && !sidebar.contains(e.target) && e.target !== toggle) {
        closeSidebar();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSidebar();
      }
    });

    sidebar.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (link && window.innerWidth < 1024) {
        closeSidebar();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) {
        closeSidebar();
      }
    });
  },

  setupForm(formId, submitCallback) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      if (submitCallback) {
        await submitCallback(data);
      }
    });
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('overflow-hidden');
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('overflow-hidden');
    }
  },

  setupModal(triggerId, modalId, closeId = null) {
    const trigger = document.getElementById(triggerId);
    const modal = document.getElementById(modalId);

    if (trigger && modal) {
      trigger.addEventListener('click', () => this.openModal(modalId));
    }

    if (closeId) {
      const closeBtn = document.getElementById(closeId);
      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.closeModal(modalId));
      }
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal(modalId);
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeModal(modalId);
      }
    });
  },

  populateTable(tableBodyId, data, columns) {
    const tbody = document.getElementById(tableBodyId);
    if (!tbody || !data) return;

    tbody.innerHTML = data.map((row) => `
      <tr class="hover:bg-slate-50 transition">
        ${columns.map((col) => `
          <td class="px-4 py-3 text-sm text-slate-700">${row[col] || '-'}</td>
        `).join('')}
      </tr>
    `).join('');
  },

  exportTable(tableId, filename = 'export.csv') {
    const table = document.getElementById(tableId);
    if (!table) return;

    const rows = table.querySelectorAll('tr');
    const csv = Array.from(rows).map((row) => {
      const cells = row.querySelectorAll('th, td');
      return Array.from(cells).map((cell) =>
        `"${cell.textContent.trim().replace(/"/g, '""')}"`
      ).join(',');
    }).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  },

  persistPreference(key, value) {
    try {
      localStorage.setItem(`telligent-${key}`, JSON.stringify(value));
    } catch (error) {
      console.warn('Unable to persist preference', error);
    }
  },

  getPreference(key, fallback = null) {
    try {
      const stored = localStorage.getItem(`telligent-${key}`);
      return stored ? JSON.parse(stored) : fallback;
    } catch (error) {
      return fallback;
    }
  },

  showToast(message, type = 'success', duration = 2600) {
    let toastRoot = document.getElementById(this.toastRootId);
    if (!toastRoot) {
      toastRoot = document.createElement('div');
      toastRoot.id = this.toastRootId;
      toastRoot.className = 'fixed inset-x-4 bottom-4 z-[120] flex flex-col items-end gap-2 pointer-events-none';
      document.body.appendChild(toastRoot);
    }

    const toast = document.createElement('div');
    const tones = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-red-600 text-white',
      warning: 'bg-amber-600 text-white',
      info: 'bg-slate-800 text-white'
    };
    toast.className = `pointer-events-auto rounded-xl px-4 py-3 text-sm shadow-lg ${tones[type] || tones.info}`;
    toast.textContent = message;
    toastRoot.appendChild(toast);

    window.setTimeout(() => {
      toast.remove();
    }, duration);
  },

  showFeedback(message, type = 'success', duration = 3000) {
    const feedbackEl = document.getElementById('feedback-message');
    if (!feedbackEl) return;

    const colors = {
      success: 'bg-green-50 border-green-200 text-green-800',
      error: 'bg-red-50 border-red-200 text-red-800',
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      info: 'bg-blue-50 border-blue-200 text-blue-800'
    };

    feedbackEl.className = `mt-4 rounded-xl border p-4 text-sm ${colors[type] || colors.info}`;
    feedbackEl.textContent = message;
    feedbackEl.classList.remove('hidden');

    setTimeout(() => {
      feedbackEl.classList.add('hidden');
    }, duration);
  },

  requireSession() {
    const session = this.checkSession();
    if (!session && !window.location.pathname.endsWith('index.html')) {
      window.location.href = 'index.html';
    }
    return session;
  },

  initialize() {
    if (this.initialized) {
      return;
    }

    this.setupDropdowns();
    this.setupMobileNavigation();
    this.setActiveNavItem();
    this.bindSafeActions();
    this.requireSession();
    this.initialized = true;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.initialize();
});
