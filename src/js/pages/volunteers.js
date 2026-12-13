import { dataService } from '../services/dataService.js';
import { t } from '../i18n/language.js';
import { debounce, escapeHtml, parseCommaList } from '../utils/helpers.js';
import { isRequired, isValidEmail, validateFields } from '../utils/validation.js';
import { exportToCsv } from '../utils/csv.js';
import { renderCrudShell, renderRowActionButtons, paginateAndSort } from '../components/crudLayout.js';
import { renderDataTable } from '../components/table.js';
import { renderPagination } from '../components/pagination.js';
import { renderStatusBadge } from '../components/badges.js';
import { openModal, openConfirmModal, closeModal } from '../components/modal.js';
import { showNotification } from '../components/notification.js';

export function renderVolunteersPage(container) {
  const state = {
    search: '',
    status: 'all',
    availability: 'all',
    sortKey: 'fullName',
    sortDirection: 'asc',
    page: 1,
    pageSize: 10
  };

  const filtersHtml = `
    <select data-filter-status class="input-field">
      <option value="all">${escapeHtml(t('common.allStatuses'))}</option>
      <option value="active">${escapeHtml(t('status.active'))}</option>
      <option value="pending">${escapeHtml(t('status.pending'))}</option>
      <option value="inactive">${escapeHtml(t('status.inactive'))}</option>
    </select>
    <select data-filter-availability class="input-field">
      <option value="all">${escapeHtml(t('common.all'))}</option>
      <option value="weekends">${escapeHtml(t('availability.weekends'))}</option>
      <option value="weekdays">${escapeHtml(t('availability.weekdays'))}</option>
      <option value="evenings">${escapeHtml(t('availability.evenings'))}</option>
      <option value="flexible">${escapeHtml(t('availability.flexible'))}</option>
    </select>
  `;

  const shell = renderCrudShell({
    container,
    title: t('volunteers.title'),
    subtitle: t('volunteers.subtitle'),
    addLabel: t('volunteers.addTitle'),
    filtersHtml
  });

  const getFilteredItems = () => {
    const query = state.search.trim().toLowerCase();
    return dataService.getAll('volunteers').filter((vol) => {
      const matchesSearch =
        !query ||
        vol.fullName.toLowerCase().includes(query) ||
        vol.email.toLowerCase().includes(query) ||
        vol.city.toLowerCase().includes(query) ||
        vol.skills.join(' ').toLowerCase().includes(query);
      const matchesStatus = state.status === 'all' || vol.status === state.status;
      const matchesAvailability = state.availability === 'all' || vol.availability === state.availability;
      return matchesSearch && matchesStatus && matchesAvailability;
    });
  };

  const openVolunteerDetails = (vol) => {
    openModal({
      title: vol.fullName,
      size: 'sm',
      contentHtml: `
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-400">${escapeHtml(vol.city)}</span>
            ${renderStatusBadge(vol.status)}
          </div>
          <div class="space-y-2 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-800/60">
            <p><span class="text-slate-400">${escapeHtml(t('volunteers.fieldEmail'))}:</span> <strong class="text-slate-800 dark:text-slate-200">${escapeHtml(vol.email)}</strong></p>
            <p><span class="text-slate-400">${escapeHtml(t('volunteers.fieldPhone'))}:</span> <strong class="text-slate-800 dark:text-slate-200">${escapeHtml(vol.phone || '-')}</strong></p>
            <p><span class="text-slate-400">${escapeHtml(t('volunteers.fieldAvailability'))}:</span> <strong class="text-slate-800 dark:text-slate-200">${escapeHtml(t(`availability.${vol.availability}`))}</strong></p>
          </div>
          <div class="space-y-2">
            <p class="text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldSkills'))}</p>
            <div class="flex flex-wrap gap-1.5">
              ${vol.skills.map((skill) => `<span class="badge-pill bg-emerald-50 text-brand-green dark:bg-emerald-950 dark:text-emerald-300">${escapeHtml(skill)}</span>`).join('')}
            </div>
          </div>
        </div>
      `
    });
  };

  const openVolunteerForm = (existing = null) => {
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? t('volunteers.editTitle') : t('volunteers.addTitle'),
      size: 'md',
      contentHtml: `
        <form id="volunteer-crud-form" class="space-y-4" novalidate>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldName'))}</label>
              <input name="fullName" type="text" class="input-field" value="${escapeHtml(existing?.fullName || '')}" />
              <p data-error="fullName" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldEmail'))}</label>
              <input name="email" type="email" class="input-field" value="${escapeHtml(existing?.email || '')}" />
              <p data-error="email" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldPhone'))}</label>
              <input name="phone" type="text" class="input-field" value="${escapeHtml(existing?.phone || '')}" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldCity'))}</label>
              <input name="city" type="text" class="input-field" value="${escapeHtml(existing?.city || '')}" />
              <p data-error="city" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldAvailability'))}</label>
              <select name="availability" class="input-field">
                ${['weekends', 'weekdays', 'evenings', 'flexible'].map((av) => `<option value="${av}" ${(existing?.availability || 'weekends') === av ? 'selected' : ''}>${escapeHtml(t(`availability.${av}`))}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldStatus'))}</label>
              <select name="status" class="input-field">
                ${['active', 'pending', 'inactive'].map((st) => `<option value="${st}" ${(existing?.status || 'active') === st ? 'selected' : ''}>${escapeHtml(t(`status.${st}`))}</option>`).join('')}
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('volunteers.fieldSkills'))}</label>
              <input name="skills" type="text" class="input-field" value="${escapeHtml((existing?.skills || []).join(', '))}" />
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" data-modal-close class="btn-outline">${escapeHtml(t('common.cancel'))}</button>
            <button type="submit" class="btn-primary">${escapeHtml(t('common.save'))}</button>
          </div>
        </form>
      `,
      onMount: (body) => {
        const form = body.querySelector('#volunteer-crud-form');
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const formData = new FormData(form);
          const payload = {
            fullName: String(formData.get('fullName') || '').trim(),
            email: String(formData.get('email') || '').trim(),
            phone: String(formData.get('phone') || '').trim(),
            city: String(formData.get('city') || '').trim(),
            availability: String(formData.get('availability') || 'weekends'),
            status: String(formData.get('status') || 'active'),
            skills: parseCommaList(formData.get('skills'))
          };

          const validation = validateFields({
            fullName: [{ valid: isRequired(payload.fullName), message: t('common.requiredField') }],
            email: [
              { valid: isRequired(payload.email), message: t('common.requiredField') },
              { valid: isValidEmail(payload.email), message: t('common.invalidEmail') }
            ],
            city: [{ valid: isRequired(payload.city), message: t('common.requiredField') }]
          });

          body.querySelectorAll('[data-error]').forEach((el) => {
            const key = el.dataset.error;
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

          if (isEdit) {
            dataService.update('volunteers', existing.id, payload);
            showNotification(t('common.updatedSuccess'), 'success');
          } else {
            dataService.create('volunteers', payload);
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
        key: 'fullName',
        label: t('volunteers.fieldName'),
        sortable: true,
        render: (row) => `
          <div>
            <p class="font-semibold text-slate-900 dark:text-white">${escapeHtml(row.fullName)}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(row.email)}</p>
          </div>
        `
      },
      {
        key: 'city',
        label: t('volunteers.fieldCity'),
        sortable: true,
        render: (row) => escapeHtml(row.city)
      },
      {
        key: 'availability',
        label: t('volunteers.fieldAvailability'),
        sortable: true,
        render: (row) => escapeHtml(t(`availability.${row.availability}`))
      },
      {
        key: 'skills',
        label: t('volunteers.fieldSkills'),
        sortable: false,
        render: (row) => `<span class="text-xs text-slate-600 dark:text-slate-300">${escapeHtml(row.skills.slice(0, 2).join(', ') || '-')}</span>`
      },
      {
        key: 'status',
        label: t('volunteers.fieldStatus'),
        sortable: true,
        render: (row) => renderStatusBadge(row.status)
      },
      {
        key: 'actions',
        label: t('common.actions'),
        sortable: false,
        render: (row) => renderRowActionButtons(row.id)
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
        const vol = dataService.getVolunteerById(id);
        if (!vol) {
          return;
        }
        if (action === 'view') {
          openVolunteerDetails(vol);
        } else if (action === 'edit') {
          openVolunteerForm(vol);
        } else if (action === 'delete') {
          openConfirmModal({
            message: t('common.confirmDeleteMessage'),
            itemLabel: vol.fullName,
            onConfirm: () => {
              dataService.remove('volunteers', id);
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

  container.querySelector('[data-filter-availability]').addEventListener('change', (event) => {
    state.availability = event.target.value;
    state.page = 1;
    renderTable();
  });

  shell.addButton.addEventListener('click', () => openVolunteerForm());

  shell.exportButton.addEventListener('click', () => {
    const items = getFilteredItems();
    const headers = ['ID', 'Full Name', 'Email', 'Phone', 'City', 'Skills', 'Availability', 'Status'];
    const rows = items.map((vol) => [
      vol.id,
      vol.fullName,
      vol.email,
      vol.phone,
      vol.city,
      vol.skills.join('; '),
      vol.availability,
      vol.status
    ]);
    exportToCsv('finderr-volunteers.csv', headers, rows);
    showNotification(t('common.exportSuccess'), 'info');
  });
}
