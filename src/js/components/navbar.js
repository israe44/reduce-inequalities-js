import { getLanguage, t } from '../i18n/language.js';
import { authService } from '../services/authService.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderNavbar({ isDark, isOnline }) {
  const user = authService.getCurrentUser();
  const currentLang = getLanguage();

  const initials = (user?.fullName || 'F')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return `
    <header class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
      <div class="flex items-center gap-3">
        <button type="button" data-action="toggle-mobile-sidebar" class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Menu">
          <i data-lucide="menu" class="h-5 w-5"></i>
        </button>
        <div class="flex items-center gap-2 lg:hidden">
          <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-green text-white">
            <i data-lucide="sprout" class="h-4 w-4"></i>
          </span>
          <span class="font-bold text-slate-900 dark:text-white">${escapeHtml(t('app.name'))}</span>
        </div>
        ${
          !isOnline
            ? `<span class="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <i data-lucide="wifi-off" class="h-3.5 w-3.5"></i>
                ${escapeHtml(t('app.offlineBadge'))}
              </span>`
            : ''
        }
      </div>

      <div class="flex items-center gap-2.5">
        <div class="relative flex items-center">
          <i data-lucide="globe" class="pointer-events-none absolute start-2.5 h-4 w-4 text-slate-400"></i>
          <select data-language-select aria-label="${escapeHtml(t('settings.languageTitle'))}" class="rounded-xl border border-slate-200 bg-slate-50 py-1.5 pe-3 ps-8 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 focus:border-brand-green focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <option value="fr" ${currentLang === 'fr' ? 'selected' : ''}>FR</option>
            <option value="en" ${currentLang === 'en' ? 'selected' : ''}>EN</option>
            <option value="ar" ${currentLang === 'ar' ? 'selected' : ''}>AR</option>
          </select>
        </div>

        <button type="button" data-action="toggle-theme" class="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700" aria-label="${escapeHtml(t('settings.appearanceTitle'))}">
          <i data-lucide="${isDark ? 'sun' : 'moon'}" class="h-4 w-4"></i>
        </button>

        <button type="button" data-nav-route="profile" class="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 py-1 pe-3 ps-1.5 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700">
          <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-purple text-xs font-bold text-white">${escapeHtml(initials)}</span>
          <span class="hidden text-start sm:block">
            <span class="block text-xs font-semibold text-slate-800 dark:text-slate-100">${escapeHtml(user?.fullName || '')}</span>
          </span>
        </button>
      </div>
    </header>
  `;
}
