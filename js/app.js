(function () {
  const NAV_ITEMS = [
    {
      id: 'dashboard',
      labelKey: 'navDashboard',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>'
    },
    {
      id: 'initiatives',
      labelKey: 'navInitiatives',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3z"/>'
    },
    {
      id: 'participants',
      labelKey: 'navParticipants',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>'
    },
    {
      id: 'organizers',
      labelKey: 'navOrganizers',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>'
    },
    {
      id: 'donations',
      labelKey: 'navDonations',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>'
    },
    {
      id: 'categories',
      labelKey: 'navCategories',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>'
    }
  ];

  let currentPage = 'dashboard';

  const renderSidebarNav = () => {
    const nav = document.querySelector('#sidebar-nav');
    if (!nav) return;
    nav.innerHTML = '';

    NAV_ITEMS.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.navPage = item.id;
      const isActive = currentPage === item.id;
      btn.className = isActive
        ? 'w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-md bg-forest-tint text-forest border-s-4 border-forest transition-colors'
        : 'w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md text-ink-muted hover:text-ink hover:bg-stonebg transition-colors';

      btn.innerHTML = `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">${item.icon}</svg>`;
      const label = document.createElement('span');
      label.textContent = window.i18n.t(item.labelKey);
      btn.appendChild(label);
      nav.appendChild(btn);
    });
  };

  const updateTopbarUser = () => {
    const session = window.auth.getSession();
    if (!session) return;
    const avatar = document.querySelector('#user-avatar');
    const nameEl = document.querySelector('#user-display-name');
    const roleEl = document.querySelector('#user-display-role');
    if (avatar) avatar.textContent = session.initials;
    if (nameEl) nameEl.textContent = session.name;
    if (roleEl) roleEl.textContent = window.i18n.t(session.role === 'admin' ? 'roleAdmin' : 'roleUser');
  };

  const updateWeatherCard = () => {
    const card = document.querySelector('#weather-context-card');
    const weather = window.dataStore.weather;
    if (!card) return;
    if (!weather) {
      card.classList.add('hidden');
      return;
    }
    card.textContent = `${window.i18n.t('weatherLabel')}: ${weather.temperature}°C`;
    card.classList.remove('hidden');
  };

  const navigateTo = (pageId = 'dashboard', resetCrud = true) => {
    const valid = NAV_ITEMS.some((item) => item.id === pageId);
    currentPage = valid ? pageId : 'dashboard';
    window.location.hash = currentPage;

    const activeItem = NAV_ITEMS.find((item) => item.id === currentPage);
    const titleEl = document.querySelector('#topbar-title');
    if (titleEl && activeItem) titleEl.textContent = window.i18n.t(activeItem.labelKey);

    renderSidebarNav();
    window.ui.setSidebarOpen(false);

    if (currentPage === 'dashboard') {
      window.dashboardManager.render();
    } else {
      window.dashboardManager.destroyCharts();
      window.crudManager.render(currentPage, resetCrud);
    }
  };

  const renderViewState = () => {
    const loginView = document.querySelector('#login-view');
    const appShell = document.querySelector('#app-shell');
    if (!loginView || !appShell) return;

    if (!window.auth.isAuthenticated()) {
      window.dashboardManager.destroyCharts();
      appShell.classList.add('hidden');
      loginView.classList.remove('hidden');
      return;
    }

    loginView.classList.add('hidden');
    appShell.classList.remove('hidden');
    updateTopbarUser();
    updateWeatherCard();

    const hashPage = window.location.hash.replace('#', '');
    navigateTo(hashPage || currentPage, true);
  };

  const bindEvents = () => {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.i18n.setLanguage(btn.getAttribute('data-lang-btn'));
        if (window.auth.isAuthenticated()) {
          updateTopbarUser();
          updateWeatherCard();
          navigateTo(currentPage, false);
        }
      });
    });

    const loginForm = document.querySelector('#login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const email = document.querySelector('#login-email').value;
        const password = document.querySelector('#login-password').value;
        const errEl = document.querySelector('#login-error');

        if (!email.trim() || !password) {
          errEl.textContent = window.i18n.t('loginRequired');
          errEl.classList.remove('hidden');
          return;
        }

        const user = window.auth.login(email, password);
        if (!user) {
          errEl.textContent = window.i18n.t('loginInvalid');
          errEl.classList.remove('hidden');
          return;
        }

        errEl.classList.add('hidden');
        loginForm.reset();
        window.ui.showToast(window.i18n.t('loginSuccess'), 'success');
        window.location.hash = 'dashboard';
        renderViewState();
      });
    }

    const togglePwdBtn = document.querySelector('#toggle-password-btn');
    if (togglePwdBtn) {
      togglePwdBtn.addEventListener('click', () => {
        const pwdInput = document.querySelector('#login-password');
        if (!pwdInput) return;
        pwdInput.type = pwdInput.type === 'password' ? 'text' : 'password';
      });
    }

    document.querySelectorAll('.demo-fill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelector('#login-email').value = btn.dataset.demoEmail;
        document.querySelector('#login-password').value = btn.dataset.demoPass;
        document.querySelector('#login-error').classList.add('hidden');
      });
    });

    const sidebarNav = document.querySelector('#sidebar-nav');
    if (sidebarNav) {
      sidebarNav.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-nav-page]');
        if (!btn) return;
        navigateTo(btn.dataset.navPage, true);
      });
    }

    const logoutBtn = document.querySelector('#logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        window.auth.logout();
        window.ui.showToast(window.i18n.t('logoutSuccess'), 'info');
        renderViewState();
      });
    }

    const resetDataBtn = document.querySelector('#reset-data-btn');
    if (resetDataBtn) {
      resetDataBtn.addEventListener('click', () => {
        window.ui.openConfirmModal({
          title: window.i18n.t('resetConfirmTitle'),
          message: window.i18n.t('resetConfirmMsg'),
          confirmLabel: window.i18n.t('confirm'),
          confirmVariant: 'danger',
          onConfirm: async () => {
            await window.dataStore.resetData();
            window.ui.showToast(window.i18n.t('resetSuccess'), 'success');
            navigateTo(currentPage, true);
          }
        });
      });
    }

    const openSidebarBtn = document.querySelector('#open-sidebar-btn');
    const closeSidebarBtn = document.querySelector('#close-sidebar-btn');
    const sidebarBackdrop = document.querySelector('#sidebar-backdrop');
    if (openSidebarBtn) openSidebarBtn.addEventListener('click', () => window.ui.setSidebarOpen(true));
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', () => window.ui.setSidebarOpen(false));
    if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', () => window.ui.setSidebarOpen(false));

    const modalCloseBtn = document.querySelector('#modal-close-btn');
    const modalOverlay = document.querySelector('#modal-overlay');
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', window.ui.closeModal);
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (event) => {
        if (event.target === modalOverlay) window.ui.closeModal();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') window.ui.closeModal();
    });

    window.addEventListener('hashchange', () => {
      if (!window.auth.isAuthenticated()) return;
      const hashPage = window.location.hash.replace('#', '');
      if (hashPage && hashPage !== currentPage) navigateTo(hashPage, true);
    });
  };

  document.addEventListener('DOMContentLoaded', async () => {
    window.i18n.init();
    const { offlineFallback } = await window.dataStore.init();
    bindEvents();
    renderViewState();

    if (offlineFallback) {
      window.ui.showToast(window.i18n.t('errLoadData'), 'info');
    }

    window.dataStore.fetchPublicWeather().then(() => {
      if (window.auth.isAuthenticated()) updateWeatherCard();
    });
  });
})();
