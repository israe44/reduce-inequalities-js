import { dataService } from '../services/dataService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { debounce, escapeHtml, formatDate } from '../utils/helpers.js';
import { isRequired, isPositiveNumber, isNonNegativeNumber, validateFields } from '../utils/validation.js';
import { exportToCsv } from '../utils/csv.js';
import { renderCrudShell, renderRowActionButtons, paginateAndSort } from '../components/crudLayout.js';
import { renderDataTable } from '../components/table.js';
import { renderPagination } from '../components/pagination.js';
import { renderCategoryBadge, renderStatusBadge } from '../components/badges.js';
import { openModal, openConfirmModal, closeModal } from '../components/modal.js';
import { showNotification } from '../components/notification.js';

export function renderInitiativesPage(container, { navigate }) {
  const categories = dataService.getAll('categories');
  const locale = getLocaleCode(getLanguage());

  const state = {
    search: '',
    categoryId: 'all',
    status: 'all',
    sortKey: 'createdAt',
    sortDirection: 'desc',
    page: 1,
    pageSize: 10
  };

  const filtersHtml = `
    <select data-filter-category class="input-field">
      <option value="all">${escapeHtml(t('common.allCategories'))}</option>
      ${categories.map((cat) => `<option value="${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</option>`).join('')}
    </select>
    <select data-filter-status class="input-field">
      <option value="all">${escapeHtml(t('common.allStatuses'))}</option>
      <option value="active">${escapeHtml(t('status.active'))}</option>
      <option value="upcoming">${escapeHtml(t('status.upcoming'))}</option>
      <option value="completed">${escapeHtml(t('status.completed'))}</option>
    </select>
  `;

  const shell = renderCrudShell({
    container,
    title: t('initiatives.title'),
    addLabel: t('initiatives.addTitle'),
    filtersHtml
  });

  const getFilteredItems = () => {
    const query = state.search.trim().toLowerCase();
    return dataService.getAll('initiatives').filter((item) => {
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.city.toLowerCase().includes(query) ||
        item.organizer.toLowerCase().includes(query);
      const matchesCategory = state.categoryId === 'all' || item.categoryId === state.categoryId;
      const matchesStatus = state.status === 'all' || item.status === state.status;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  };

  const openInitiativeForm = (existing = null) => {
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? t('initiatives.editTitle') : t('initiatives.addTitle'),
      size: 'lg',
      contentHtml: `
        <form id="initiative-crud-form" class="space-y-4" novalidate>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldTitle'))}</label>
              <input name="title" type="text" class="input-field" value="${escapeHtml(existing?.title || '')}" />
              <p data-error="title" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldDescription'))}</label>
              <textarea name="description" rows="3" class="input-field">${escapeHtml(existing?.description || '')}</textarea>
              <p data-error="description" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldCategory'))}</label>
              <select name="categoryId" class="input-field">
                ${categories.map((cat) => `<option value="${escapeHtml(cat.id)}" ${existing?.categoryId === cat.id ? 'selected' : ''}>${escapeHtml(cat.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldStatus'))}</label>
              <select name="status" class="input-field">
                ${['active', 'upcoming', 'completed'].map((st) => `<option value="${st}" ${(existing?.status || 'active') === st ? 'selected' : ''}>${escapeHtml(t(`status.${st}`))}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldCity'))}</label>
              <input name="city" type="text" class="input-field" value="${escapeHtml(existing?.city || '')}" />
              <p data-error="city" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldLocation'))}</label>
              <input name="location" type="text" class="input-field" value="${escapeHtml(existing?.location || '')}" />
              <p data-error="location" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldStartDate'))}</label>
              <input name="startDate" type="date" class="input-field" value="${escapeHtml(existing?.startDate || '')}" />
              <p data-error="startDate" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldEndDate'))}</label>
              <input name="endDate" type="date" class="input-field" value="${escapeHtml(existing?.endDate || '')}" />
              <p data-error="endDate" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldOrganizer'))}</label>
              <input name="organizer" type="text" class="input-field" value="${escapeHtml(existing?.organizer || '')}" />
              <p data-error="organizer" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldImage'))}</label>
              <input name="image" type="url" class="input-field" value="${escapeHtml(existing?.image || '')}" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldNeeded'))}</label>
              <input name="volunteersNeeded" type="number" min="1" class="input-field" value="${escapeHtml(existing?.volunteersNeeded ?? 15)}" />
              <p data-error="volunteersNeeded" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('initiatives.fieldCurrent'))}</label>
              <input name="currentVolunteers" type="number" min="0" class="input-field" value="${escapeHtml(existing?.currentVolunteers ?? 0)}" />
              <p data-error="currentVolunteers" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" data-modal-close class="btn-outline">${escapeHtml(t('common.cancel'))}</button>
            <button type="submit" class="btn-primary">${escapeHtml(t('common.save'))}</button>
          </div>
        </form>
      `,
      onMount: (body) => {
        const form = body.querySelector('#initiative-crud-form');
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const formData = new FormData(form);
          const payload = {
            title: String(formData.get('title') || '').trim(),
            description: String(formData.get('description') || '').trim(),
            categoryId: String(formData.get('categoryId') || ''),
            status: String(formData.get('status') || 'active'),
            city: String(formData.get('city') || '').trim(),
            location: String(formData.get('location') || '').trim(),
            startDate: String(formData.get('startDate') || ''),
            endDate: String(formData.get('endDate') || ''),
            organizer: String(formData.get('organizer') || '').trim(),
            image: String(formData.get('image') || '').trim(),
            volunteersNeeded: Number(formData.get('volunteersNeeded')),
            currentVolunteers: Number(formData.get('currentVolunteers'))
          };

          const validation = validateFields({
            title: [{ valid: isRequired(payload.title), message: t('common.requiredField') }],
            description: [{ valid: isRequired(payload.description), message: t('common.requiredField') }],
            city: [{ valid: isRequired(payload.city), message: t('common.requiredField') }],
            location: [{ valid: isRequired(payload.location), message: t('common.requiredField') }],
            startDate: [{ valid: isRequired(payload.startDate), message: t('common.requiredField') }],
            endDate: [{ valid: isRequired(payload.endDate), message: t('common.requiredField') }],
            organizer: [{ valid: isRequired(payload.organizer), message: t('common.requiredField') }],
            volunteersNeeded: [{ valid: isPositiveNumber(payload.volunteersNeeded), message: t('common.invalidPositiveNumber') }],
            currentVolunteers: [{ valid: isNonNegativeNumber(payload.currentVolunteers), message: t('common.invalidNonNegativeNumber') }]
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
            dataService.update('initiatives', existing.id, payload);
            showNotification(t('common.updatedSuccess'), 'success');
          } else {
            dataService.create('initiatives', payload);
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
        key: 'title',
        label: t('initiatives.fieldTitle'),
        sortable: true,
        render: (row) => `
          <div>
            <p class="font-semibold text-slate-900 dark:text-white">${escapeHtml(row.title)}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(row.organizer)}</p>
          </div>
        `
      },
      {
        key: 'categoryId',
        label: t('initiatives.fieldCategory'),
        sortable: true,
        render: (row) => renderCategoryBadge(dataService.getCategoryById(row.categoryId))
      },
      {
        key: 'city',
        label: t('initiatives.fieldCity'),
        sortable: true,
        render: (row) => escapeHtml(row.city)
      },
      {
        key: 'startDate',
        label: t('initiatives.fieldStartDate'),
        sortable: true,
        render: (row) => escapeHtml(formatDate(row.startDate, locale))
      },
      {
        key: 'currentVolunteers',
        label: t('initiatives.volunteersProgress'),
        sortable: true,
        render: (row) => `<span class="font-semibold">${row.currentVolunteers}/${row.volunteersNeeded}</span>`
      },
      {
        key: 'status',
        label: t('initiatives.fieldStatus'),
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
        const item = dataService.getInitiativeById(id);
        if (!item) {
          return;
        }
        if (action === 'view') {
          navigate('initiative-details', { id });
        } else if (action === 'edit') {
          openInitiativeForm(item);
        } else if (action === 'delete') {
          openConfirmModal({
            message: t('common.confirmDeleteMessage'),
            itemLabel: item.title,
            onConfirm: () => {
              dataService.remove('initiatives', id);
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

  container.querySelector('[data-filter-category]').addEventListener('change', (event) => {
    state.categoryId = event.target.value;
    state.page = 1;
    renderTable();
  });

  container.querySelector('[data-filter-status]').addEventListener('change', (event) => {
    state.status = event.target.value;
    state.page = 1;
    renderTable();
  });

  shell.addButton.addEventListener('click', () => openInitiativeForm());

  shell.exportButton.addEventListener('click', () => {
    const items = getFilteredItems();
    const headers = ['ID', 'Title', 'Category', 'City', 'Location', 'Organizer', 'Start Date', 'End Date', 'Needed', 'Current', 'Status'];
    const rows = items.map((item) => [
      item.id,
      item.title,
      dataService.getCategoryById(item.categoryId)?.name || '',
      item.city,
      item.location,
      item.organizer,
      item.startDate,
      item.endDate,
      item.volunteersNeeded,
      item.currentVolunteers,
      item.status
    ]);
    exportToCsv('finderr-initiatives.csv', headers, rows);
    showNotification(t('common.exportSuccess'), 'info');
  });
}
