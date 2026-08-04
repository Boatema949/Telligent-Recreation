// Component Loader - Simple fetch-based component injection system
// Loads header, sidebar, footer, and navbar components into pages

const ComponentLoader = {
  initialized: false,
  initializationPromise: null,

  async loadComponent(componentName, targetId) {
    try {
      const response = await fetch(`components/${componentName}.html`);
      if (!response.ok) {
        throw new Error(`Failed to load component: ${componentName}`);
      }
      const html = await response.text();
      const targetElement = document.getElementById(targetId);

      if (targetElement) {
        targetElement.innerHTML = html;
        return true;
      }

      console.error(`Target element not found: ${targetId}`);
      return false;
    } catch (error) {
      console.error(`Error loading component ${componentName}:`, error);
      return false;
    }
  },

  async loadStandardComponents() {
    await this.loadComponent('header', 'header-container');
    await this.loadComponent('footer', 'footer-container');
  },

  async loadSidebar(context = 'default') {
    await this.loadComponent('sidebar', 'sidebar-container');
    this.populateSidebarNavigation(context);
  },

  async loadNavbar(context = 'default') {
    const navbarContainer = document.getElementById('navbar-container');
    if (navbarContainer) {
      await this.loadComponent('navbar', 'navbar-container');
      this.populateNavbar(context);
    }
  },

  populateSidebarNavigation(context) {
    const navContainer = document.getElementById('sidebar-nav');
    const navItems = MockData?.navigation?.[context] || MockData?.navigation?.default || [];

    if (!navContainer) return;

    if (!navItems.length) {
      navContainer.innerHTML = '<p class="text-sm text-slate-500">No navigation items available.</p>';
      return;
    }

    navContainer.innerHTML = navItems.map((item) => `
      <a href="${item.href}" class="flex items-center gap-2 lg:gap-3 px-3 py-2 rounded-lg text-xs md:text-sm font-medium whitespace-nowrap">
        <i class="fa-solid ${item.icon} w-4 lg:w-5 text-center"></i>
        <span>${item.label}</span>
      </a>
    `).join('');
  },

  populateNavbar(context) {
    const navbarTitle = document.getElementById('navbar-title');

    if (navbarTitle) {
      navbarTitle.textContent = this.formatContextTitle(context);
    }
  },

  formatContextTitle(context) {
    const titles = {
      academicDean: 'Academic Dean Dashboard',
      financeOffice: 'Finance Office',
      examinationOffice: 'Examination Office',
      headAcademics: 'Head Academics',
      icampusAdministrator: 'iCampus Administrator',
      registry: 'Registry',
      studentAffairs: 'Student Affairs',
      transcriptOfficer: 'Transcript Officer',
      default: 'Dashboard'
    };
    return titles[context] || 'Dashboard';
  },

  updateHeaderTitle(title) {
    const headerTitle = document.getElementById('header-title');
    if (headerTitle) {
      headerTitle.textContent = title;
    }
  },

  updateProfileInfo() {
    const profileName = document.getElementById('profile-name');
    const notificationBadge = document.getElementById('notification-badge');

    if (profileName && MockData.currentUser) {
      profileName.textContent = MockData.currentUser.name;
    }

    if (notificationBadge && MockData.notifications) {
      const unreadCount = MockData.notifications.filter((n) => !n.read).length;
      if (unreadCount > 0) {
        notificationBadge.classList.remove('hidden');
      }
    }
  },

  async initializePage(context = 'default', headerTitle = null) {
    if (this.initialized) {
      return;
    }

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = (async () => {
      await this.loadStandardComponents();
      await this.loadSidebar(context);
      await this.loadNavbar(context);

      if (headerTitle) {
        this.updateHeaderTitle(headerTitle);
      }

      this.updateProfileInfo();

      if (typeof App !== 'undefined' && typeof App.initialize === 'function') {
        App.initialize();
      }

      this.initialized = true;
    })();

    return this.initializationPromise;
  }
};
