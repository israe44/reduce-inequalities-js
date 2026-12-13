import { dataService } from '../services/dataService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { debounce, escapeHtml, formatDate } from '../utils/helpers.js';
import { isRequired, validateFields } from '../utils/validation.js';
import { exportToCsv } from '../utils/csv.js';
import { renderCrudShell, renderRowActionButtons, paginateAndSort } from '../components/crudLayout.js';
import { renderDataTable } from '../components/table.js';
import { renderPagination } from '../components/pagination.js';
import { renderStatusBadge } from '../components/badges.js';
import { openModal, openConfirmModal, closeModal } from '../components/modal.js';
import { showNotification } from '../components/notification.js';

export function renderApplicationsPage(container) {
  const initiatives = dataService.getAll('initiatives');
  const volunteers = dataService.getAll('volunteers');
  const locale = getLocaleCode(getLanguage());

  const state = {
    search: '',
    status: 'all',
    initiativeId: 'all',
    sortKey: 'applicationDate',
    sortDirection: 'desc',
    page: 1,
    pageSize: 10
  };

  const filtersHtml = `
    <select data-filter-status class="input-field">
      <option value="all">${escapeHtml(t('common.allStatuses'))}</option>
      <option value="pending">${escapeHtml(t('status.pending'))}</option>
      <option value="accepted">${escapeHtml(t('status.accepted'))}</option>
      <option value="rejected">${escapeHtml(t('status.rejected'))}</option>
    </select>
    <select data-filter-initiative class="input-field">
      <option value="all">${escapeHtml(t('common.all'))}</option>
      ${initiatives.map((ini) => `<option value="${escapeHtml(ini.id)}">${escapeHtml(ini.title)}</option>`).join('')}
    </select>
  `;

  const shell = renderCrudShell({
    container,
    title: t('applications.title'),
    addLabel: t('applications.addTitle'),
    filtersHtml
  });

  const getFilteredItems = () => {
    const query = state.search.trim().toLowerCase();
    return dataService.getAll('applications').filter((app) => {
      const vol = dataService.getVolunteerById(app.volunteerId);
      const ini = dataService.getInitiativeById(app.initiativeId);
      const matchesSearch =
        !query ||
        (vol?.fullName || '').toLowerCase().includes(query) ||
        (ini?.title || '').toLowerCase().includes(query) ||
        app.motivation.toLowerCase().includes(query);
      const matchesStatus = state.status === 'all' || app.status === state.status;
      const matchesInitiative = state.initiativeId === 'all' || app.initiativeId === state.initiativeId;
      return matchesSearch && matchesStatus && matchesInitiative;
    });
  };

  const openApplicationDetails = (app) => {
    const vol = dataService.getVolunteerById(app.volunteerId);
    const ini = dataService.getInitiativeById(app.initiativeId);
    openModal({
      title: t('common.details'),
      size: 'sm',
      contentHtml: `
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400">${escapeHtml(formatDate(app.applicationDate, locale))}</span>
            ${renderStatusBadge(app.status)}
          </div>
          <div>
            <p class="text-xs text-slate-400">${escapeHtml(t('applications.fieldVolunteer'))}</p>
            <p class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(vol?.fullName || app.userId)}</p>
          </div>
          <div>
            <p class="text-xs text-slate-400">${escapeHtml(t('applications.fieldInitiative'))}</p>
            <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(ini?.title || '-')}</p>
          </div>
          <div>
            <p class="text-xs text-slate-400">${escapeHtml(t('applications.fieldMotivation'))}</p>
            <p class="mt-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">${escapeHtml(app.motivation)}</p>
          </div>
        </div>
      `
    });
  };

  const openApplicationForm = (existing = null) => {
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? t('applications.editTitle') : t('applications.addTitle'),
      size: 'md',
      contentHtml: `
        <form id="application-crud-form" class="space-y-4" novalidate>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('applications.fieldVolunteer'))}</label>
            <select name="volunteerId" class="input-field">
              ${volunteers.map((vol) => `<option value="${escapeHtml(vol.id)}" ${existing?.volunteerId === vol.id ? 'selected' : ''}>${escapeHtml(vol.fullName)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('applications.fieldInitiative'))}</label>
            <select name="initiativeId" class="input-field">
              ${initiatives.map((ini) => `<option value="${escapeHtml(ini.id)}" ${existing?.initiativeId === ini.id ? 'selected' : ''}>${escapeHtml(ini.title)}</option>`).join('')}
            </select>
          </div>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('applications.fieldStatus'))}</label>
              <select name="status" class="input-field">
                ${['pending', 'accepted', 'rejected'].map((st) => `<option value="${st}" ${(existing?.status || 'pending') === st ? 'selected' : ''}>${escapeHtml(t(`status.${st}`))}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('applications.fieldDate'))}</label>
              <input name="applicationDate" type="date" class="input-field" value="${escapeHtml(existing?.applicationDate || new Date().toISOString().slice(0, 10))}" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('applications.fieldMotivation'))}</label>
            <textarea name="motivation" rows="3" class="input-field">${escapeHtml(existing?.motivation || '')}</textarea>
            <p data-error="motivation" class="mt-1 hidden text-xs text-rose-600"></p>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" data-modal-close class="btn-outline">${escapeHtml(t('common.cancel'))}</button>
            <button type="submit" class="btn-primary">${escapeHtml(t('common.save'))}</button>
          </div>
        </form>
      `,
      onMount: (body) => {
        const form = body.querySelector('#application-crud-form');
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const formData = new FormData(form);
          const volunteerId = String(formData.get('volunteerId') || '');
          const volunteer = dataService.getVolunteerById(volunteerId);

          const payload = {
            volunteerId,
            userId: volunteer?.email || '',
            initiativeId: String(formData.get('initiativeId') || ''),
            status: String(formData.get('status') || 'pending'),
            applicationDate: String(formData.get('applicationDate') || ''),
            motivation: String(formData.get('motivation') || '').trim()
          };

          const validation = validateFields({
            motivation: [{ valid: isRequired(payload.motivation), message: t('common.requiredField') }]
          });

          const errorEl = body.querySelector('[data-error="motivation"]');
          if (!validation.isValid) {
            errorEl.textContent = validation.errors.motivation;
            errorEl.classList.remove('hidden');
            return;
          }
          errorEl.classList.add('hidden');

          if (isEdit) {
            dataService.update('applications', existing.id, payload);
            showNotification(t('common.updatedSuccess'), 'success');
          } else {
            dataService.create('applications', payload);
            showNotification(t('common.createdSuccess'), 'success');
          }
          closeModal();
          renderTable();
        });
      }
    });
  };

  const renderTable = () => {
    const filtered = getFilteredItems();
    const { pageItems, totalItems, safePage } = paginateAndSort(filtered, state);
    state.page = safePage;

    const columns = [
      {
        key: 'volunteerId',
        label: t('applications.fieldVolunteer'),
        sortable: true,
        render: (row) => {
          const vol = dataService.getVolunteerById(row.volunteerId);
          return `<span class="font-semibold text-slate-900 dark:text-white">${escapeHtml(vol?.fullName || row.userId)}</span>`;
        }
      },
      {
        key: 'initiativeId',
        label: t('applications.fieldInitiative'),
        sortable: true,
        render: (row) => {
          const ini = dataService.getInitiativeById(row.initiativeId);
          return escapeHtml(ini?.title || '-');
        }
      },
      {
        key: 'applicationDate',
        label: t('applications.fieldDate'),
        sortable: true,
        render: (row) => escapeHtml(formatDate(row.applicationDate, locale))
      },
      {
        key: 'status',
        label: t('applications.fieldStatus'),
        sortable: true,
        render: (row) => renderStatusBadge(row.status)
      },
      {
        key: 'actions',
        label: t('common.actions'),
        sortable: false,
        render: (row) => {
          const quickButtons =
            row.status === 'pending'
              ? `
                <button type="button" data-row-action="accept" data-row-id="${escapeHtml(row.id)}" class="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950" title="${escapeHtml(t('applications.accept'))}">
                  <i data-lucide="check" class="h-4 w-4"></i>
                </button>
                <button type="button" data-row-action="reject" data-row-id="${escapeHtml(row.id)}" class="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950" title="${escapeHtml(t('applications.reject'))}">
                  <i data-lucide="x" class="h-4 w-4"></i>
                </button>
              `
              : '';
          return renderRowActionButtons(row.id, quickButtons);
        }
      }
    ];

    renderDataTable({
      container: shell.tableContainer,
      columns,
      rows: pageItems,
      sortKey: state.sortKey,
      sortDirection: state.sortDirection,
      onSort: (key) => {
        if (state.sortKey === key) {
          state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
          state.sortKey = key;
          state.sortDirection = 'asc';
        }
        renderTable();
      },
      onAction: (action, id) => {
        const item = dataService.getById('applications', id);
        if (!item) {
          return;
        }
        if (action === 'accept') {
          dataService.update('applications', id, { status: 'accepted' });
          showNotification(t('common.updatedSuccess'), 'success');
          renderTable();
        } else if (action === 'reject') {
          dataService.update('applications', id, { status: 'rejected' });
          showNotification(t('common.updatedSuccess'), 'info');
          renderTable();
        } else if (action === 'view') {
          openApplicationDetails(item);
        } else if (action === 'edit') {
          openApplicationForm(item);
        } else if (action === 'delete') {
          const vol = dataService.getVolunteerById(item.volunteerId);
          openConfirmModal({
            message: t('common.confirmDeleteMessage'),
            itemLabel: vol?.fullName || item.id,
            onConfirm: () => {
              dataService.remove('applications', id);
              showNotification(t('common.deletedSuccess'), 'success');
              renderTable();
            }
          });
        }
      }
    });

    renderPagination({
      container: shell.paginationContainer,
      currentPage: state.page,
      totalItems,
      pageSize: state.pageSize,
      onPageChange: (nextPage) => {
        state.page = nextPage;
        renderTable();
      },
      onPageSizeChange: (nextSize) => {
        state.pageSize = nextSize;
        state.page = 1;
        renderTable();
      }
    });
  };

  renderTable();

  shell.searchInput.addEventListener(
    'input',
    debounce((event) => {
      state.search = event.target.value;
      state.page = 1;
      renderTable();
    }, 200)
  );

  container.querySelector('[data-filter-status]').addEventListener('change', (event) => {
    state.status = event.target.value;
    state.page = 1;
    renderTable();
  });

  container.querySelector('[data-filter-initiative]').addEventListener('change', (event) => {
    state.initiativeId = event.target.value;
    state.page = 1;
    renderTable();
  });

  shell.addButton.addEventListener('click', () => openApplicationForm());

  shell.exportButton.addEventListener('click', () => {
    const items = getFilteredItems();
    const headers = ['ID', 'Volunteer', 'Initiative', 'Date', 'Status', 'Motivation'];
    const rows = items.map((app) => [
      app.id,
      dataService.getVolunteerById(app.volunteerId)?.fullName || app.userId,
      dataService.getInitiativeById(app.initiativeId)?.title || '',
      app.applicationDate,
      app.status,
      app.motivation
    ]);
    exportToCsv('finderr-applications.csv', headers, rows);
    showNotification(t('common.exportSuccess'), 'info');
  });
}
