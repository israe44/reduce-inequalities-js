import { authService } from '../services/authService.js';
import { t, getLanguage, setLanguage } from '../i18n/language.js';
import { escapeHtml } from '../utils/helpers.js';
import { isRequired, isValidEmail, validateFields } from '../utils/validation.js';
import { showNotification } from '../components/notification.js';
import { refreshIcons } from '../components/icons.js';

export function renderLoginPage(container, { onLoginSuccess, onRerender }) {
  const currentLang = getLanguage();

  container.innerHTML = `
    <div class="min-h-screen flex flex-col justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div class="mx-auto w-full max-w-md space-y-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green text-white shadow-sm">
              <i data-lucide="sprout" class="h-5 w-5"></i>
            </span>
            <span class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">${escapeHtml(t('app.name'))}</span>
          </div>
          <select data-login-lang class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-green focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <option value="fr" ${currentLang === 'fr' ? 'selected' : ''}>FR</option>
            <option value="en" ${currentLang === 'en' ? 'selected' : ''}>EN</option>
            <option value="ar" ${currentLang === 'ar' ? 'selected' : ''}>AR</option>
          </select>
        </div>

        <div class="card-surface p-6 sm:p-8 space-y-6">
          <div class="space-y-1.5">
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(t('auth.title'))}</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('auth.subtitle'))}</p>
          </div>

          <form id="login-form" class="space-y-4" novalidate>
            <div>
              <label for="login-email" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('auth.email'))}</label>
              <input id="login-email" name="email" type="email" class="input-field" placeholder="${escapeHtml(t('auth.emailPlaceholder'))}" required />
              <p data-error-for="email" class="mt-1 hidden text-xs text-rose-600 dark:text-rose-400"></p>
            </div>

            <div>
              <label for="login-password" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('auth.password'))}</label>
              <input id="login-password" name="password" type="password" class="input-field" placeholder="${escapeHtml(t('auth.passwordPlaceholder'))}" required />
              <p data-error-for="password" class="mt-1 hidden text-xs text-rose-600 dark:text-rose-400"></p>
            </div>

            <div id="login-auth-error" class="hidden rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"></div>

            <button type="submit" class="btn-primary w-full">
              <i data-lucide="log-in" class="h-4 w-4"></i>
              <span>${escapeHtml(t('auth.signIn'))}</span>
            </button>
          </form>

          <div class="border-t border-slate-100 pt-5 dark:border-slate-800 space-y-3">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">${escapeHtml(t('auth.demoAccounts'))}</p>
            <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button type="button" data-demo-fill="admin" class="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-3 text-start transition-colors hover:border-brand-purple hover:bg-violet-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-violet-500">
                <span class="text-xs font-bold text-brand-purple dark:text-violet-400">${escapeHtml(t('auth.adminAccount'))}</span>
                <span class="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">admin@app.com</span>
                <span class="text-[11px] text-slate-400">admin123</span>
              </button>
              <button type="button" data-demo-fill="user" class="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-3 text-start transition-colors hover:border-brand-green hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-emerald-500">
                <span class="text-xs font-bold text-brand-green dark:text-emerald-400">${escapeHtml(t('auth.userAccount'))}</span>
                <span class="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">user@app.com</span>
                <span class="text-[11px] text-slate-400">user123</span>
              </button>
            </div>
            <p class="text-[11px] text-slate-400 dark:text-slate-500">${escapeHtml(t('app.demoAuthNotice'))}</p>
          </div>
        </div>
      </div>
    </div>
  `;

  refreshIcons(container);

  const form = container.querySelector('#login-form');
  const emailInput = container.querySelector('#login-email');
  const passwordInput = container.querySelector('#login-password');
  const authErrorBox = container.querySelector('#login-auth-error');

  container.querySelector('[data-login-lang]').addEventListener('change', (event) => {
    setLanguage(event.target.value);
    onRerender();
  });

  container.querySelectorAll('[data-demo-fill]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.demoFill === 'admin') {
        emailInput.value = 'admin@app.com';
        passwordInput.value = 'admin123';
      } else {
        emailInput.value = 'user@app.com';
        passwordInput.value = 'user123';
      }
      authErrorBox.classList.add('hidden');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    authErrorBox.classList.add('hidden');

    const validation = validateFields({
      email: [
        { valid: isRequired(emailInput.value), message: t('common.requiredField') },
        { valid: isValidEmail(emailInput.value), message: t('common.invalidEmail') }
      ],
      password: [
        { valid: isRequired(passwordInput.value), message: t('common.requiredField') }
      ]
    });

    container.querySelectorAll('[data-error-for]').forEach((el) => {
      const field = el.dataset.errorFor;
      if (validation.errors[field]) {
        el.textContent = validation.errors[field];
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });

    if (!validation.isValid) {
      return;
    }

    const result = authService.login(emailInput.value, passwordInput.value);
    if (!result.success) {
      authErrorBox.textContent = t('auth.invalidCredentials');
      authErrorBox.classList.remove('hidden');
      return;
    }

    showNotification(t('auth.loginSuccess'), 'success');
    onLoginSuccess();
  });
}
