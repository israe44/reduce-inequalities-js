import { dataService } from '../services/dataService.js';
import { authService } from '../services/authService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { escapeHtml, formatDate, getFallbackImage } from '../utils/helpers.js';
import { isRequired, validateFields } from '../utils/validation.js';
import { renderCategoryBadge, renderStatusBadge } from '../components/badges.js';
import { openModal, closeModal } from '../components/modal.js';
import { showNotification } from '../components/notification.js';
import { refreshIcons } from '../components/icons.js';

export function renderInitiativeDetailsPage(container, { navigate, params = {} }) {
  const initiative = dataService.getInitiativeById(params.id) || dataService.getAll('initiatives')[0];
  if (!initiative) {
    container.innerHTML = `<div class="card-surface p-8 text-center text-sm">${escapeHtml(t('common.noResults'))}</div>`;
    return;
  }

  const user = authService.getCurrentUser();
  const isAdmin = authService.isAdmin();
  const category = dataService.getCategoryById(initiative.categoryId);
  const locale = getLocaleCode(getLanguage());
  const progress = initiative.getProgressPercentage();
  const applicants = dataService.getApplicationsByInitiative(initiative.id);
  const existingApplication = applicants.find((app) => app.userId === user?.email);

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <button type="button" data-back-explore class="btn-outline py-2 text-xs">
        <i data-lucide="arrow-left" class="h-4 w-4"></i>
        <span>${escapeHtml(t('common.back'))}</span>
      </button>

      <div class="card-surface overflow-hidden">
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <div class="h-64 lg:h-auto lg:col-span-5 bg-slate-100 dark:bg-slate-800">
            <img src="${escapeHtml(initiative.image || getFallbackImage())}" alt="${escapeHtml(initiative.title)}" class="h-full w-full object-cover" onerror="this.src='${getFallbackImage()}'" />
          </div>
          <div class="p-6 sm:p-8 lg:col-span-7 space-y-5">
            <div class="flex flex-wrap items-center gap-2">
              ${renderCategoryBadge(category)}
              ${renderStatusBadge(initiative.status)}
            </div>

            <div class="space-y-2">
              <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(initiative.title)}</h1>
              <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-300">${escapeHtml(initiative.description)}</p>
            </div>

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div class="flex items-center gap-2.5 text-xs">
                <i data-lucide="building-2" class="h-4 w-4 text-brand-purple"></i>
                <div>
                  <span class="block text-slate-400">${escapeHtml(t('initiatives.fieldOrganizer'))}</span>
                  <span class="font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(initiative.organizer)}</span>
                </div>
              </div>
              <div class="flex items-center gap-2.5 text-xs">
                <i data-lucide="map-pin" class="h-4 w-4 text-brand-green"></i>
                <div>
                  <span class="block text-slate-400">${escapeHtml(t('initiatives.fieldLocation'))}</span>
                  <span class="font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(initiative.location)}</span>
                </div>
              </div>
              <div class="flex items-center gap-2.5 text-xs">
                <i data-lucide="calendar" class="h-4 w-4 text-brand-green"></i>
                <div>
                  <span class="block text-slate-400">${escapeHtml(t('initiatives.fieldStartDate'))}</span>
                  <span class="font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(formatDate(initiative.startDate, locale))}</span>
                </div>
              </div>
              <div class="flex items-center gap-2.5 text-xs">
                <i data-lucide="calendar-check" class="h-4 w-4 text-brand-purple"></i>
                <div>
                  <span class="block text-slate-400">${escapeHtml(t('initiatives.fieldEndDate'))}</span>
                  <span class="font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(formatDate(initiative.endDate, locale))}</span>
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <div class="flex items-center justify-between text-xs font-semibold">
                <span class="text-slate-600 dark:text-slate-300">${initiative.currentVolunteers} / ${initiative.volunteersNeeded} ${escapeHtml(t('initiatives.volunteersProgress'))}</span>
                <span class="text-brand-green">${progress}%</span>
              </div>
              <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div class="h-full rounded-full bg-brand-green transition-all" style="width: ${progress}%"></div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3 pt-2">
              ${
                existingApplication
                  ? `<span class="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-brand-green dark:bg-emerald-950 dark:text-emerald-400">
                      <i data-lucide="check-circle-2" class="h-4 w-4"></i>
                      ${escapeHtml(t('initiatives.alreadyApplied'))} (${escapeHtml(t(`status.${existingApplication.status}`))})
                    </span>`
                  : `<button type="button" data-apply-btn class="btn-primary" ${initiative.status === 'completed' ? 'disabled' : ''}>
                      <i data-lucide="send" class="h-4 w-4"></i>
                      <span>${escapeHtml(t('initiatives.applyNow'))}</span>
                    </button>`
              }
              ${
                isAdmin
                  ? `<button type="button" data-nav-route="initiatives-manage" class="btn-outline">
                      <i data-lucide="settings-2" class="h-4 w-4"></i>
                      <span>${escapeHtml(t('initiatives.title'))}</span>
                    </button>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>

      ${
        isAdmin
          ? `
        <div class="card-surface p-6 space-y-4">
          <h2 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(t('initiatives.applicantsTitle'))} (${applicants.length})</h2>
          ${
            applicants.length === 0
              ? `<p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('initiatives.noApplicants'))}</p>`
              : `<div class="divide-y divide-slate-100 dark:divide-slate-800">
                  ${applicants
                    .map((app) => {
                      const vol = dataService.getVolunteerById(app.volunteerId);
                      return `
                        <div class="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(vol?.fullName || app.userId)}</p>
                            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(app.motivation)}</p>
                          </div>
                          <div class="flex items-center gap-2">
                            <span class="text-xs text-slate-400">${escapeHtml(formatDate(app.applicationDate, locale))}</span>
                            ${renderStatusBadge(app.status)}
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>
      `
          : ''
      }
    </div>
  `;

  refreshIcons(container);

  container.querySelector('[data-back-explore]').addEventListener('click', () => {
    navigate('explore');
  });

  const applyButton = container.querySelector('[data-apply-btn]');
  if (applyButton) {
    applyButton.addEventListener('click', () => {
      openModal({
        title: t('initiatives.applyModalTitle'),
        size: 'sm',
        contentHtml: `
          <form id="apply-initiative-form" class="space-y-4" novalidate>
            <p class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(initiative.title)}</p>
            <div>
              <label for="apply-motivation" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.motivationLabel'))}</label>
              <textarea id="apply-motivation" rows="4" class="input-field" placeholder="${escapeHtml(t('initiatives.motivationPlaceholder'))}" required></textarea>
              <p data-apply-error class="mt-1 hidden text-xs text-rose-600 dark:text-rose-400"></p>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" data-modal-close class="btn-outline">${escapeHtml(t('common.cancel'))}</button>
              <button type="submit" class="btn-primary">${escapeHtml(t('initiatives.applyNow'))}</button>
            </div>
          </form>
        `,
        onMount: (body) => {
          const form = body.querySelector('#apply-initiative-form');
          const textarea = body.querySelector('#apply-motivation');
          const errorEl = body.querySelector('[data-apply-error]');

          form.addEventListener('submit', (event) => {
            event.preventDefault();
            const check = validateFields({
              motivation: [{ valid: isRequired(textarea.value), message: t('common.requiredField') }]
            });

            if (!check.isValid) {
              errorEl.textContent = check.errors.motivation;
              errorEl.classList.remove('hidden');
              return;
            }

            let volunteer = dataService.getVolunteerByEmail(user.email);
            if (!volunteer) {
              volunteer = dataService.create('volunteers', {
                fullName: user.fullName,
                email: user.email,
                phone: '',
                city: user.city || 'Paris',
                skills: [],
                availability: 'flexible',
                status: 'active'
              });
            }

            dataService.create('applications', {
              userId: user.email,
              volunteerId: volunteer.id,
              initiativeId: initiative.id,
              applicationDate: new Date().toISOString().slice(0, 10),
              status: 'pending',
              motivation: textarea.value.trim()
            });

            closeModal();
            showNotification(t('initiatives.applicationSent'), 'success');
            renderInitiativeDetailsPage(container, { navigate, params: { id: initiative.id } });
          });
        }
      });
    });
  }
}
