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
    },
    {
      id: 'trainings',
      labelKey: 'navTrainings',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 14l9-5-9-5-9 5 9 5z"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/>'
    },
    {
      id: 'participations',
      labelKey: 'navAdminParticipations',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>'
    }
  ];

  const USER_NAV_ITEMS = [
    { id: 'home', labelKey: 'navHome' },
    { id: 'user-initiatives', labelKey: 'navInitiatives' },
    { id: 'user-trainings', labelKey: 'navTrainings' },
    { id: 'user-participations', labelKey: 'navMyParticipations' },
    { id: 'user-profile', labelKey: 'navProfile' }
  ];

  let currentPage = 'dashboard';
  let currentUserPage = 'home';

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

  const renderUserNav = () => {
    const topnav = document.querySelector('#user-topnav');
    const mobileNav = document.querySelector('#user-mobile-nav');
    [topnav, mobileNav].forEach((nav, idx) => {
      if (!nav) return;
      nav.innerHTML = '';
      USER_NAV_ITEMS.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.userNav = item.id;
        const isActive = currentUserPage === item.id;
        btn.className = idx === 0
          ? isActive
            ? 'px-3 py-1.5 text-xs font-semibold rounded-md bg-forest-tint text-forest transition-colors'
            : 'px-3 py-1.5 text-xs font-medium rounded-md text-ink-muted hover:text-ink hover:bg-stonebg transition-colors'
          : isActive
            ? 'w-full text-start px-3 py-2 text-sm font-semibold rounded-md bg-forest-tint text-forest'
            : 'w-full text-start px-3 py-2 text-sm font-medium rounded-md text-ink-muted hover:text-ink hover:bg-stonebg';
        btn.textContent = window.i18n.t(item.labelKey);
        nav.appendChild(btn);
      });
    });
  };

  const updateUserPortalHeader = () => {
    const session = window.auth.getSession();
    if (!session) return;
    const avatar = document.querySelector('#user-portal-avatar');
    const nameEl = document.querySelector('#user-portal-name');
    if (avatar) avatar.textContent = session.initials;
    if (nameEl) nameEl.textContent = session.name;
  };

  const navigateUserTo = (pageId = 'home') => {
    const validIds = [...USER_NAV_ITEMS.map((i) => i.id), 'user-notifications'];
    currentUserPage = validIds.includes(pageId) ? pageId : 'home';
    window.location.hash = currentUserPage;
    renderUserNav();
    const mobileNav = document.querySelector('#user-mobile-nav');
    if (mobileNav) mobileNav.classList.add('hidden');
    window.userPortal.render(currentUserPage, navigateUserTo);
  };

  const renderViewState = () => {
    const loginView = document.querySelector('#login-view');
    const appShell = document.querySelector('#app-shell');
    const userShell = document.querySelector('#user-shell');
    if (!loginView || !appShell || !userShell) return;

    const session = window.auth.getSession();
    if (!session) {
      window.dashboardManager.destroyCharts();
      appShell.classList.add('hidden');
      userShell.classList.add('hidden');
      loginView.classList.remove('hidden');
      return;
    }

    loginView.classList.add('hidden');

    if (session.role === 'admin') {
      userShell.classList.add('hidden');
      appShell.classList.remove('hidden');
      updateTopbarUser();
      updateWeatherCard();
      const hashPage = window.location.hash.replace('#', '');
      navigateTo(hashPage || currentPage, true);
    } else {
      window.dashboardManager.destroyCharts();
      appShell.classList.add('hidden');
      userShell.classList.remove('hidden');
      updateUserPortalHeader();
      const hashPage = window.location.hash.replace('#', '');
      navigateUserTo(hashPage || currentUserPage);
    }
  };

  const bindEvents = () => {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.i18n.setLanguage(btn.getAttribute('data-lang-btn'));
        const session = window.auth.getSession();
        if (!session) return;
        if (session.role === 'admin') {
          updateTopbarUser();
          updateWeatherCard();
          navigateTo(currentPage, false);
        } else {
          updateUserPortalHeader();
          navigateUserTo(currentUserPage);
        }
      });
    });

    const authTabLogin = document.querySelector('#auth-tab-login');
    const authTabSignup = document.querySelector('#auth-tab-signup');
    const loginPanel = document.querySelector('#login-panel');
    const signupPanel = document.querySelector('#signup-panel');
    if (authTabLogin && authTabSignup && loginPanel && signupPanel) {
      const switchAuthTab = (mode) => {
        const isLogin = mode === 'login';
        loginPanel.classList.toggle('hidden', !isLogin);
        signupPanel.classList.toggle('hidden', isLogin);
        authTabLogin.className = isLogin
          ? 'py-1.5 text-xs font-semibold rounded bg-white text-forest shadow-sm transition-colors'
          : 'py-1.5 text-xs font-semibold rounded text-ink-muted hover:text-ink transition-colors';
        authTabSignup.className = !isLogin
          ? 'py-1.5 text-xs font-semibold rounded bg-white text-forest shadow-sm transition-colors'
          : 'py-1.5 text-xs font-semibold rounded text-ink-muted hover:text-ink transition-colors';
      };
      authTabLogin.addEventListener('click', () => switchAuthTab('login'));
      authTabSignup.addEventListener('click', () => switchAuthTab('signup'));
    }

    const signupForm = document.querySelector('#signup-form');
    if (signupForm) {
      signupForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const name = document.querySelector('#signup-name').value.trim();
        const email = document.querySelector('#signup-email').value.trim();
        const city = document.querySelector('#signup-city').value;
        const password = document.querySelector('#signup-password').value;
        const errEl = document.querySelector('#signup-error');

        if (name.length < 3 || !email || password.length < 4) {
          errEl.textContent = window.i18n.t('loginRequired');
          errEl.classList.remove('hidden');
          return;
        }
        const res = window.auth.signup({ name, email, password, city });
        if (!res.ok) {
          errEl.textContent = window.i18n.t(res.key);
          errEl.classList.remove('hidden');
          return;
        }
        errEl.classList.add('hidden');
        signupForm.reset();
        window.ui.showToast(window.i18n.t('signupSuccess'), 'success');
        window.location.hash = 'home';
        renderViewState();
      });
    }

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
        window.location.hash = user.role === 'admin' ? 'dashboard' : 'home';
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

    const userLogoutBtn = document.querySelector('#user-logout-btn');
    if (userLogoutBtn) {
      userLogoutBtn.addEventListener('click', () => {
        window.auth.logout();
        window.ui.showToast(window.i18n.t('logoutSuccess'), 'info');
        renderViewState();
      });
    }

    const userMobileMenuBtn = document.querySelector('#user-mobile-menu-btn');
    const userMobileNav = document.querySelector('#user-mobile-nav');
    if (userMobileMenuBtn && userMobileNav) {
      userMobileMenuBtn.addEventListener('click', () => {
        userMobileNav.classList.toggle('hidden');
      });
    }

    document.addEventListener('click', (event) => {
      const userNavBtn = event.target.closest('[data-user-nav]');
      if (!userNavBtn) return;
      navigateUserTo(userNavBtn.dataset.userNav);
    });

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
      const session = window.auth.getSession();
      if (!session) return;
      const hashPage = window.location.hash.replace('#', '');
      if (session.role === 'admin') {
        if (hashPage && hashPage !== currentPage) navigateTo(hashPage, true);
      } else {
        if (hashPage && hashPage !== currentUserPage) navigateUserTo(hashPage);
      }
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
