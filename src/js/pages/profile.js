import { authService } from '../services/authService.js';
import { dataService } from '../services/dataService.js';
import { t } from '../i18n/language.js';
import { escapeHtml, parseCommaList } from '../utils/helpers.js';
import { isRequired, isValidEmail, validateFields } from '../utils/validation.js';
import { showNotification } from '../components/notification.js';
import { refreshIcons } from '../components/icons.js';

export function renderProfilePage(container, { onProfileUpdated }) {
  const user = authService.getCurrentUser();
  const volunteer = dataService.getVolunteerByEmail(user?.email);
  const myApps = dataService.getApplicationsByUser(user?.email);
  const acceptedApps = myApps.filter((app) => app.status === 'accepted').length;

  container.innerHTML = `
    <div class="space-y-6 fade-in max-w-4xl">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(t('profile.title'))}</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('profile.subtitle'))}</p>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div class="card-surface p-5">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">${escapeHtml(t('profile.roleLabel'))}</p>
          <p class="mt-1 text-lg font-bold text-brand-purple dark:text-violet-400">${escapeHtml(user?.role === 'admin' ? t('profile.roleAdmin') : t('profile.roleUser'))}</p>
        </div>
        <div class="card-surface p-5">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">${escapeHtml(t('profile.statsApplied'))}</p>
          <p class="mt-1 text-lg font-bold text-slate-900 dark:text-white">${myApps.length}</p>
        </div>
        <div class="card-surface p-5">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">${escapeHtml(t('profile.statsAccepted'))}</p>
          <p class="mt-1 text-lg font-bold text-brand-green dark:text-emerald-400">${acceptedApps}</p>
        </div>
      </div>

      <form id="profile-form" class="card-surface p-6 space-y-5" novalidate>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="prof-name" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldName'))}</label>
            <input id="prof-name" type="text" class="input-field" value="${escapeHtml(volunteer?.fullName || user?.fullName || '')}" />
            <p data-error-for="fullName" class="mt-1 hidden text-xs text-rose-600"></p>
          </div>
          <div>
            <label for="prof-email" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldEmail'))}</label>
            <input id="prof-email" type="email" class="input-field" value="${escapeHtml(volunteer?.email || user?.email || '')}" readonly />
          </div>
          <div>
            <label for="prof-phone" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldPhone'))}</label>
            <input id="prof-phone" type="text" class="input-field" value="${escapeHtml(volunteer?.phone || '')}" />
          </div>
          <div>
            <label for="prof-city" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldCity'))}</label>
            <input id="prof-city" type="text" class="input-field" value="${escapeHtml(volunteer?.city || user?.city || '')}" />
            <p data-error-for="city" class="mt-1 hidden text-xs text-rose-600"></p>
          </div>
          <div>
            <label for="prof-availability" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldAvailability'))}</label>
            <select id="prof-availability" class="input-field">
              ${['weekends', 'weekdays', 'evenings', 'flexible']
                .map((opt) => `<option value="${opt}" ${(volunteer?.availability || 'weekends') === opt ? 'selected' : ''}>${escapeHtml(t(`availability.${opt}`))}</option>`)
                .join('')}
            </select>
          </div>
          <div>
            <label for="prof-skills" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldSkills'))}</label>
            <input id="prof-skills" type="text" class="input-field" value="${escapeHtml((volunteer?.skills || []).join(', '))}" />
          </div>
        </div>

        <div class="flex justify-end">
          <button type="submit" class="btn-primary">
            <i data-lucide="save" class="h-4 w-4"></i>
            <span>${escapeHtml(t('profile.saveProfile'))}</span>
          </button>
        </div>
      </form>
    </div>
  `;

  refreshIcons(container);

  const form = container.querySelector('#profile-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const fullName = container.querySelector('#prof-name').value.trim();
    const email = container.querySelector('#prof-email').value.trim();
    const phone = container.querySelector('#prof-phone').value.trim();
    const city = container.querySelector('#prof-city').value.trim();
    const availability = container.querySelector('#prof-availability').value;
    const skills = parseCommaList(container.querySelector('#prof-skills').value);

    const validation = validateFields({
      fullName: [{ valid: isRequired(fullName), message: t('common.requiredField') }],
      email: [{ valid: isValidEmail(email), message: t('common.invalidEmail') }],
      city: [{ valid: isRequired(city), message: t('common.requiredField') }]
    });

    container.querySelectorAll('[data-error-for]').forEach((el) => {
      const key = el.dataset.errorFor;
      if (validation.errors[key]) {
        el.textContent = validation.errors[key];
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });

    if (!validation.isValid) {
      return;
    }

    authService.updateSessionUser({ fullName, city });

    if (volunteer) {
      dataService.update('volunteers', volunteer.id, {
        fullName,
        phone,
        city,
        availability,
        skills
      });
    }

    showNotification(t('profile.profileUpdated'), 'success');
    onProfileUpdated();
  });
}
