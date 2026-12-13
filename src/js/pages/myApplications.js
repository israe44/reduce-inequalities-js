import { dataService } from '../services/dataService.js';
import { authService } from '../services/authService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { escapeHtml, formatDate } from '../utils/helpers.js';
import { isRequired, validateFields } from '../utils/validation.js';
import { renderStatusBadge } from '../components/badges.js';
import { openModal, openConfirmModal, closeModal } from '../components/modal.js';
import { showNotification } from '../components/notification.js';
import { refreshIcons } from '../components/icons.js';

export function renderMyApplicationsPage(container, { navigate }) {
  const user = authService.getCurrentUser();
  const locale = getLocaleCode(getLanguage());
  let statusFilter = 'all';

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(t('applications.myTitle'))}</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('applications.mySubtitle'))}</p>
        </div>
        <select data-my-app-filter class="input-field w-48">
          <option value="all">${escapeHtml(t('common.allStatuses'))}</option>
          <option value="pending">${escapeHtml(t('status.pending'))}</option>
          <option value="accepted">${escapeHtml(t('status.accepted'))}</option>
          <option value="rejected">${escapeHtml(t('status.rejected'))}</option>
        </select>
      </div>

      <div id="my-applications-list" class="space-y-4"></div>
    </div>
  `;

  const listEl = container.querySelector('#my-applications-list');

  const renderList = () => {
    const applications = dataService
      .getApplicationsByUser(user?.email)
      .filter((app) => statusFilter === 'all' || app.status === statusFilter);

    if (applications.length === 0) {
      listEl.innerHTML = `
        <div class="card-surface flex flex-col items-center justify-center p-12 text-center space-y-3">
          <i data-lucide="file-text" class="h-10 w-10 text-slate-400"></i>
          <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(t('common.noResults'))}</p>
          <button type="button" data-nav-route="explore" class="btn-primary text-xs">${escapeHtml(t('home.exploreCta'))}</button>
        </div>
      `;
      refreshIcons(listEl);
      return;
    }

    listEl.innerHTML = applications
      .map((app) => {
        const initiative = dataService.getInitiativeById(app.initiativeId);
        return `
          <div class="card-surface p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                ${renderStatusBadge(app.status)}
                <span class="text-xs text-slate-400">${escapeHtml(formatDate(app.applicationDate, locale))}</span>
              </div>
              <h2 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(initiative?.title || '-')}</h2>
              <p class="text-xs text-slate-600 dark:text-slate-300">${escapeHtml(app.motivation)}</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              ${
                initiative
                  ? `<button type="button" data-view-ini="${escapeHtml(initiative.id)}" class="btn-outline py-2 text-xs">${escapeHtml(t('common.details'))}</button>`
                  : ''
              }
              <button type="button" data-edit-app="${escapeHtml(app.id)}" class="btn-outline py-2 text-xs">${escapeHtml(t('common.edit'))}</button>
              <button type="button" data-delete-app="${escapeHtml(app.id)}" class="btn-outline py-2 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400">${escapeHtml(t('applications.withdraw'))}</button>
            </div>
          </div>
        `;
      })
      .join('');

    refreshIcons(listEl);
  };

  renderList();

  container.querySelector('[data-my-app-filter]').addEventListener('change', (event) => {
    statusFilter = event.target.value;
    renderList();
  });

  listEl.addEventListener('click', (event) => {
    const viewBtn = event.target.closest('[data-view-ini]');
    if (viewBtn) {
      navigate('initiative-details', { id: viewBtn.dataset.viewIni });
      return;
    }

    const editBtn = event.target.closest('[data-edit-app]');
    if (editBtn) {
      const app = dataService.getById('applications', editBtn.dataset.editApp);
      if (!app) {
        return;
      }
      openModal({
        title: t('applications.editTitle'),
        size: 'sm',
        contentHtml: `
          <form id="edit-my-app-form" class="space-y-4" novalidate>
            <div>
              <label for="my-app-motivation" class="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('applications.fieldMotivation'))}</label>
              <textarea id="my-app-motivation" rows="4" class="input-field">${escapeHtml(app.motivation)}</textarea>
              <p data-my-app-error class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" data-modal-close class="btn-outline">${escapeHtml(t('common.cancel'))}</button>
              <button type="submit" class="btn-primary">${escapeHtml(t('common.save'))}</button>
            </div>
          </form>
        `,
        onMount: (body) => {
          const form = body.querySelector('#edit-my-app-form');
          const textarea = body.querySelector('#my-app-motivation');
          const errorEl = body.querySelector('[data-my-app-error]');
          form.addEventListener('submit', (submitEvent) => {
            submitEvent.preventDefault();
            const check = validateFields({
              motivation: [{ valid: isRequired(textarea.value), message: t('common.requiredField') }]
            });
            if (!check.isValid) {
              errorEl.textContent = check.errors.motivation;
              errorEl.classList.remove('hidden');
              return;
            }
            dataService.update('applications', app.id, { motivation: textarea.value.trim() });
            closeModal();
            showNotification(t('common.updatedSuccess'), 'success');
            renderList();
          });
        }
      });
      return;
    }

    const deleteBtn = event.target.closest('[data-delete-app]');
    if (deleteBtn) {
      const app = dataService.getById('applications', deleteBtn.dataset.deleteApp);
      const initiative = dataService.getInitiativeById(app?.initiativeId);
      openConfirmModal({
        message: t('common.confirmDeleteMessage'),
        itemLabel: initiative?.title || app?.id,
        onConfirm: () => {
          dataService.remove('applications', app.id);
          showNotification(t('common.deletedSuccess'), 'success');
          renderList();
        }
      });
    }
  });
}
