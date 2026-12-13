import { dataService } from './services/dataService.js';
import { authService } from './services/authService.js';
import { loadFromStorage, saveToStorage } from './services/storage.js';
import { applyDocumentDirection, setLanguage, t } from './i18n/language.js';
import { renderSidebar, renderMobileBottomNav } from './components/sidebar.js';
import { renderNavbar } from './components/navbar.js';
import { showNotification } from './components/notification.js';
import { refreshIcons } from './components/icons.js';
import { renderLoginPage } from './pages/login.js';
import { renderDashboardPage, destroyDashboardCharts } from './pages/dashboard.js';
import { renderHomePage } from './pages/home.js';
import { renderExplorePage } from './pages/explore.js';
import { renderNearbyPage } from './pages/nearby.js';
import { renderInitiativeDetailsPage } from './pages/initiativeDetails.js';
import { renderMyApplicationsPage } from './pages/myApplications.js';
import { renderCommunityPage } from './pages/community.js';
import { renderProfilePage } from './pages/profile.js';
import { renderSettingsPage } from './pages/settings.js';
import { renderInitiativesPage } from './pages/initiatives.js';
import { renderOpportunitiesPage } from './pages/opportunities.js';
import { renderApplicationsPage } from './pages/applications.js';
import { renderVolunteersPage } from './pages/volunteers.js';
import { renderCategoriesPage } from './pages/categories.js';

const THEME_KEY = 'theme';

const appState = {
  route: 'home',
  params: {},
  isDark: loadFromStorage(THEME_KEY, 'light') === 'dark',
  isOnline: navigator.onLine,
  mobileSidebarOpen: false
};

function applyTheme() {
  document.documentElement.classList.toggle('dark', appState.isDark);
  saveToStorage(THEME_KEY, appState.isDark ? 'dark' : 'light');
}

function toggleTheme() {
  appState.isDark = !appState.isDark;
  applyTheme();
  renderApp();
}

function navigate(route, params = {}) {
  if (!authService.isAuthenticated()) {
    appState.route = 'login';
    appState.params = {};
    renderApp();
    return;
  }

  if (!authService.canAccessRoute(route)) {
    showNotification(t('auth.accessDenied'), 'error');
    appState.route = authService.getDefaultRoute();
    appState.params = {};
    renderApp();
    return;
  }

  appState.route = route;
  appState.params = params;
  appState.mobileSidebarOpen = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderApp();
}

function renderRouteContent(pageContainer) {
  const context = {
    navigate,
    params: appState.params,
    isDark: appState.isDark,
    onToggleTheme: toggleTheme,
    onLanguageChange: () => renderApp(),
    onProfileUpdated: () => renderApp(),
    onDataReset: () => renderApp()
  };

  if (appState.route !== 'dashboard') {
    destroyDashboardCharts();
  }

  switch (appState.route) {
    case 'dashboard':
      renderDashboardPage(pageContainer);
      break;
    case 'home':
      renderHomePage(pageContainer, context);
      break;
    case 'explore':
      renderExplorePage(pageContainer, context);
      break;
    case 'nearby':
      renderNearbyPage(pageContainer, context);
      break;
    case 'initiative-details':
      renderInitiativeDetailsPage(pageContainer, context);
      break;
    case 'my-applications':
      renderMyApplicationsPage(pageContainer, context);
      break;
    case 'community':
      renderCommunityPage(pageContainer);
      break;
    case 'initiatives-manage':
      renderInitiativesPage(pageContainer, context);
      break;
    case 'opportunities':
      renderOpportunitiesPage(pageContainer);
      break;
    case 'applications-manage':
      renderApplicationsPage(pageContainer);
      break;
    case 'volunteers':
      renderVolunteersPage(pageContainer);
      break;
    case 'categories':
      renderCategoriesPage(pageContainer);
      break;
    case 'profile':
      renderProfilePage(pageContainer, context);
      break;
    case 'settings':
      renderSettingsPage(pageContainer, context);
      break;
    default:
      renderHomePage(pageContainer, context);
      break;
  }
}

function renderApp() {
  const appRoot = document.querySelector('#app');
  if (!appRoot) {
    return;
  }

  if (!authService.isAuthenticated()) {
    destroyDashboardCharts();
    renderLoginPage(appRoot, {
      onLoginSuccess: () => {
        appState.route = authService.getDefaultRoute();
        appState.params = {};
        renderApp();
      },
      onRerender: () => renderApp()
    });
    return;
  }

  if (!authService.canAccessRoute(appState.route)) {
    appState.route = authService.getDefaultRoute();
  }

  appRoot.innerHTML = `
    <div class="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <aside class="hidden lg:block lg:w-64 lg:shrink-0 border-e border-slate-200/80 dark:border-slate-800 sticky top-0 h-screen overflow-y-auto custom-scrollbar">
        ${renderSidebar(appState.route)}
      </aside>

      ${
        appState.mobileSidebarOpen
          ? `
        <div id="mobile-drawer-backdrop" class="fixed inset-0 z-40 flex bg-slate-950/50 backdrop-blur-sm lg:hidden">
          <aside class="w-64 h-full overflow-y-auto shadow-2xl">
            ${renderSidebar(appState.route)}
          </aside>
        </div>
      `
          : ''
      }

      <div class="flex-1 flex flex-col min-w-0">
        ${renderNavbar({ isDark: appState.isDark, isOnline: appState.isOnline })}
        <main id="page-content" class="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-7xl w-full mx-auto"></main>
      </div>
    </div>
    ${renderMobileBottomNav(appState.route)}
  `;

  refreshIcons(appRoot);

  const pageContainer = appRoot.querySelector('#page-content');
  renderRouteContent(pageContainer);

  appRoot.onclick = (event) => {
    const navButton = event.target.closest('[data-nav-route]');
    if (navButton) {
      navigate(navButton.dataset.navRoute);
      return;
    }

    const actionButton = event.target.closest('[data-action]');
    if (actionButton) {
      const action = actionButton.dataset.action;
      if (action === 'logout') {
        authService.logout();
        showNotification(t('auth.logoutSuccess'), 'info');
        renderApp();
      } else if (action === 'toggle-theme') {
        toggleTheme();
      } else if (action === 'toggle-mobile-sidebar') {
        appState.mobileSidebarOpen = !appState.mobileSidebarOpen;
        renderApp();
      }
      return;
    }

    if (event.target.id === 'mobile-drawer-backdrop') {
      appState.mobileSidebarOpen = false;
      renderApp();
    }
  };

  const langSelect = appRoot.querySelector('[data-language-select]');
  if (langSelect) {
    langSelect.addEventListener('change', (event) => {
      setLanguage(event.target.value);
      renderApp();
    });
  }
}

async function bootstrap() {
  applyTheme();
  applyDocumentDirection();

  const appRoot = document.querySelector('#app');
  if (appRoot) {
    appRoot.innerHTML = `
      <div class="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <p class="text-sm font-semibold text-slate-500 dark:text-slate-400">${t('common.loading')}</p>
      </div>
    `;
  }

  await dataService.initialize();

  if (authService.isAuthenticated()) {
    appState.route = authService.getDefaultRoute();
  }

  window.addEventListener('online', () => {
    appState.isOnline = true;
    renderApp();
  });

  window.addEventListener('offline', () => {
    appState.isOnline = false;
    renderApp();
  });

  renderApp();
}

bootstrap();
