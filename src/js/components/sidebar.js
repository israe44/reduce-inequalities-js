import { t } from '../i18n/language.js';
import { escapeHtml } from '../utils/helpers.js';
import { authService } from '../services/authService.js';

export function getNavigationSections() {
  const isAdmin = authService.isAdmin();

  const sections = [
    {
      title: t('nav.communitySection'),
      items: [
        { route: 'home', label: t('nav.home'), icon: 'home' },
        { route: 'explore', label: t('nav.explore'), icon: 'compass' },
        { route: 'nearby', label: t('nav.nearby'), icon: 'map-pin' },
        { route: 'my-applications', label: t('nav.myApplications'), icon: 'file-check' },
        { route: 'community', label: t('nav.community'), icon: 'users' }
      ]
    }
  ];

  if (isAdmin) {
    sections.unshift({
      title: t('nav.managementSection'),
      items: [
        { route: 'dashboard', label: t('nav.dashboard'), icon: 'layout-dashboard' },
        { route: 'initiatives-manage', label: t('nav.initiativesManage'), icon: 'sprout' },
        { route: 'volunteers', label: t('nav.volunteers'), icon: 'heart-handshake' },
        { route: 'opportunities', label: t('nav.opportunities'), icon: 'briefcase' },
        { route: 'applications-manage', label: t('nav.applicationsManage'), icon: 'clipboard-list' },
        { route: 'categories', label: t('nav.categories'), icon: 'tags' }
      ]
    });
  }

  sections.push({
    title: t('nav.accountSection'),
    items: [
      { route: 'profile', label: t('nav.profile'), icon: 'user-circle' },
      { route: 'settings', label: t('nav.settings'), icon: 'settings' }
    ]
  });

  return sections;
}

export function renderSidebar(currentRoute) {
  const sections = getNavigationSections();
  const user = authService.getCurrentUser();

  const sectionsHtml = sections
    .map((section) => {
      const linksHtml = section.items
        .map((item) => {
          const isActive = currentRoute === item.route || (currentRoute === 'initiative-details' && item.route === 'explore');
          const activeClass = isActive
            ? 'bg-emerald-50 text-brand-green font-semibold dark:bg-emerald-950/60 dark:text-emerald-400'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100';

          return `
            <button type="button" data-nav-route="${escapeHtml(item.route)}" class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${activeClass}">
              <i data-lucide="${item.icon}" class="h-4 w-4 shrink-0"></i>
              <span class="truncate">${escapeHtml(item.label)}</span>
            </button>
          `;
        })
        .join('');

      return `
        <div class="space-y-1">
          <p class="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">${escapeHtml(section.title)}</p>
          ${linksHtml}
        </div>
      `;
    })
    .join('');

  return `
    <div class="flex h-full flex-col justify-between bg-white dark:bg-slate-900">
      <div class="space-y-6 p-4">
        <button type="button" data-nav-route="${authService.getDefaultRoute()}" class="flex w-full items-center gap-3 px-2 py-1 text-start">
          <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green text-white shadow-sm">
            <i data-lucide="sprout" class="h-5 w-5"></i>
          </span>
          <div>
            <span class="block text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">${escapeHtml(t('app.name'))}</span>
            <span class="block text-[11px] font-medium text-brand-purple dark:text-violet-400">${escapeHtml(user?.role === 'admin' ? t('profile.roleAdmin') : t('profile.roleUser'))}</span>
          </div>
        </button>

        <nav class="space-y-5">
          ${sectionsHtml}
        </nav>
      </div>

      <div class="border-t border-slate-100 p-4 dark:border-slate-800">
        <button type="button" data-action="logout" class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40">
          <i data-lucide="log-out" class="h-4 w-4 shrink-0"></i>
          <span>${escapeHtml(t('nav.logout'))}</span>
        </button>
      </div>
    </div>
  `;
}

export function renderMobileBottomNav(currentRoute) {
  const isAdmin = authService.isAdmin();
  const items = isAdmin
    ? [
        { route: 'dashboard', label: t('nav.dashboard'), icon: 'layout-dashboard' },
        { route: 'initiatives-manage', label: t('nav.initiativesManage'), icon: 'sprout' },
        { route: 'explore', label: t('nav.explore'), icon: 'compass' },
        { route: 'applications-manage', label: t('nav.applicationsManage'), icon: 'clipboard-list' },
        { route: 'profile', label: t('nav.profile'), icon: 'user-circle' }
      ]
    : [
        { route: 'home', label: t('nav.home'), icon: 'home' },
        { route: 'explore', label: t('nav.explore'), icon: 'compass' },
        { route: 'nearby', label: t('nav.nearby'), icon: 'map-pin' },
        { route: 'my-applications', label: t('nav.myApplications'), icon: 'file-check' },
        { route: 'profile', label: t('nav.profile'), icon: 'user-circle' }
      ];

  return `
    <nav class="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-1.5 backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-900/95">
      ${items
        .map((item) => {
          const isActive = currentRoute === item.route;
          return `
            <button type="button" data-nav-route="${escapeHtml(item.route)}" class="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-medium ${isActive ? 'text-brand-green dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}">
              <i data-lucide="${item.icon}" class="h-5 w-5"></i>
              <span class="max-w-[68px] truncate">${escapeHtml(item.label)}</span>
            </button>
          `;
        })
        .join('')}
    </nav>
  `;
}
