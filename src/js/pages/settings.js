import { getLanguage, setLanguage, t } from '../i18n/language.js';
import { dataService } from '../services/dataService.js';
import { escapeHtml } from '../utils/helpers.js';
import { openConfirmModal } from '../components/modal.js';
import { showNotification } from '../components/notification.js';
import { refreshIcons } from '../components/icons.js';

export function renderSettingsPage(container, { isDark, onToggleTheme, onLanguageChange, onDataReset }) {
  const currentLang = getLanguage();

  container.innerHTML = `
    <div class="space-y-6 fade-in max-w-3xl">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(t('settings.title'))}</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('settings.subtitle'))}</p>
      </div>

      <div class="card-surface p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-1">
          <h2 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(t('settings.languageTitle'))}</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(t('settings.languageDesc'))}</p>
        </div>
        <select data-settings-lang class="input-field w-48">
          <option value="fr" ${currentLang === 'fr' ? 'selected' : ''}>Français (FR)</option>
          <option value="en" ${currentLang === 'en' ? 'selected' : ''}>English (EN)</option>
          <option value="ar" ${currentLang === 'ar' ? 'selected' : ''}>العربية (AR - RTL)</option>
        </select>
      </div>

      <div class="card-surface p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-1">
          <h2 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(t('settings.appearanceTitle'))}</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(t('settings.appearanceDesc'))}</p>
        </div>
        <button type="button" data-settings-theme class="btn-outline">
          <i data-lucide="${isDark ? 'sun' : 'moon'}" class="h-4 w-4"></i>
          <span>${escapeHtml(isDark ? t('settings.lightMode') : t('settings.darkMode'))}</span>
        </button>
      </div>

      <div class="card-surface p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-1">
          <h2 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(t('settings.dataTitle'))}</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(t('settings.dataDesc'))}</p>
        </div>
        <button type="button" data-reset-demo class="btn-danger">
          <i data-lucide="rotate-ccw" class="h-4 w-4"></i>
          <span>${escapeHtml(t('settings.resetData'))}</span>
        </button>
      </div>
    </div>
  `;

  refreshIcons(container);

  container.querySelector('[data-settings-lang]').addEventListener('change', (event) => {
    setLanguage(event.target.value);
    onLanguageChange();
  });

  container.querySelector('[data-settings-theme]').addEventListener('click', () => {
    onToggleTheme();
  });

  container.querySelector('[data-reset-demo]').addEventListener('click', () => {
    openConfirmModal({
      title: t('settings.resetConfirmTitle'),
      message: t('settings.resetConfirmMessage'),
      confirmLabel: t('settings.resetData'),
      onConfirm: async () => {
        await dataService.resetDemoData();
        showNotification(t('settings.resetSuccess'), 'success');
        onDataReset();
      }
    });
  });
}
