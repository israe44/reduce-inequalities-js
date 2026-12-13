import { dataService } from '../services/dataService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { debounce, escapeHtml, formatDate, parseCommaList } from '../utils/helpers.js';
import { isRequired, validateFields } from '../utils/validation.js';
import { exportToCsv } from '../utils/csv.js';
import { renderCrudShell, renderRowActionButtons, paginateAndSort } from '../components/crudLayout.js';
import { renderDataTable } from '../components/table.js';
import { renderPagination } from '../components/pagination.js';
import { renderCategoryBadge, renderStatusBadge } from '../components/badges.js';
import { openModal, openConfirmModal, closeModal } from '../components/modal.js';
import { showNotification } from '../components/notification.js';

export function renderOpportunitiesPage(container) {
  const categories = dataService.getAll('categories');
  const locale = getLocaleCode(getLanguage());

  const state = {
    search: '',
    categoryId: 'all',
    status: 'all',
    sortKey: 'deadline',
    sortDirection: 'asc',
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
      <option value="open">${escapeHtml(t('status.open'))}</option>
      <option value="urgent">${escapeHtml(t('status.urgent'))}</option>
      <option value="closed">${escapeHtml(t('status.closed'))}</option>
    </select>
  `;

  const shell = renderCrudShell({
    container,
    title: t('opportunities.title'),
    subtitle: t('opportunities.subtitle'),
    addLabel: t('opportunities.addTitle'),
    filtersHtml
  });

  const getFilteredItems = () => {
    const query = state.search.trim().toLowerCase();
    return dataService.getAll('opportunities').filter((item) => {
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.organization.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.tags.join(' ').toLowerCase().includes(query);
      const matchesCategory = state.categoryId === 'all' || item.categoryId === state.categoryId;
      const matchesStatus = state.status === 'all' || item.status === state.status;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  };

  const openOpportunityDetails = (item) => {
    const category = dataService.getCategoryById(item.categoryId);
    openModal({
      title: item.title,
      size: 'md',
      contentHtml: `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            ${renderCategoryBadge(category)}
            ${renderStatusBadge(item.status)}
          </div>
          <p class="text-sm text-slate-600 dark:text-slate-300">${escapeHtml(item.description)}</p>
          <div class="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-800/60">
            <div><span class="text-slate-400 block">${escapeHtml(t('opportunities.fieldOrganization'))}</span><strong class="text-slate-800 dark:text-slate-200">${escapeHtml(item.organization)}</strong></div>
            <div><span class="text-slate-400 block">${escapeHtml(t('opportunities.fieldLocation'))}</span><strong class="text-slate-800 dark:text-slate-200">${escapeHtml(item.location)}</strong></div>
            <div><span class="text-slate-400 block">${escapeHtml(t('opportunities.fieldDeadline'))}</span><strong class="text-slate-800 dark:text-slate-200">${escapeHtml(formatDate(item.deadline, locale))}</strong></div>
          </div>
          <div class="space-y-2">
            <p class="text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldSkills'))}</p>
            <div class="flex flex-wrap gap-1.5">
              ${item.requiredSkills.map((skill) => `<span class="badge-pill bg-emerald-50 text-brand-green dark:bg-emerald-950 dark:text-emerald-300">${escapeHtml(skill)}</span>`).join('')}
            </div>
          </div>
          <div class="space-y-2">
            <p class="text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldTags'))}</p>
            <div class="flex flex-wrap gap-1.5">
              ${item.tags.map((tag) => `<span class="badge-pill bg-violet-50 text-brand-purple dark:bg-violet-950 dark:text-violet-300">#${escapeHtml(tag)}</span>`).join('')}
            </div>
          </div>
        </div>
      `
    });
  };

  const openOpportunityForm = (existing = null) => {
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? t('opportunities.editTitle') : t('opportunities.addTitle'),
      size: 'lg',
      contentHtml: `
        <form id="opportunity-crud-form" class="space-y-4" novalidate>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldTitle'))}</label>
              <input name="title" type="text" class="input-field" value="${escapeHtml(existing?.title || '')}" />
              <p data-error="title" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldOrganization'))}</label>
              <input name="organization" type="text" class="input-field" value="${escapeHtml(existing?.organization || '')}" />
              <p data-error="organization" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldDescription'))}</label>
              <textarea name="description" rows="3" class="input-field">${escapeHtml(existing?.description || '')}</textarea>
              <p data-error="description" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldCategory'))}</label>
              <select name="categoryId" class="input-field">
                ${categories.map((cat) => `<option value="${escapeHtml(cat.id)}" ${existing?.categoryId === cat.id ? 'selected' : ''}>${escapeHtml(cat.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldStatus'))}</label>
              <select name="status" class="input-field">
                ${['open', 'urgent', 'closed'].map((st) => `<option value="${st}" ${(existing?.status || 'open') === st ? 'selected' : ''}>${escapeHtml(t(`status.${st}`))}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldLocation'))}</label>
              <input name="location" type="text" class="input-field" value="${escapeHtml(existing?.location || '')}" />
              <p data-error="location" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldDeadline'))}</label>
              <input name="deadline" type="date" class="input-field" value="${escapeHtml(existing?.deadline || '')}" />
              <p data-error="deadline" class="mt-1 hidden text-xs text-rose-600"></p>
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldSkills'))}</label>
              <input name="requiredSkills" type="text" class="input-field" value="${escapeHtml((existing?.requiredSkills || []).join(', '))}" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('opportunities.fieldTags'))}</label>
              <input name="tags" type="text" class="input-field" value="${escapeHtml((existing?.tags || []).join(', '))}" />
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" data-modal-close class="btn-outline">${escapeHtml(t('common.cancel'))}</button>
            <button type="submit" class="btn-primary">${escapeHtml(t('common.save'))}</button>
          </div>
        </form>
      `,
      onMount: (body) => {
        const form = body.querySelector('#opportunity-crud-form');
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const formData = new FormData(form);
          const payload = {
            title: String(formData.get('title') || '').trim(),
            organization: String(formData.get('organization') || '').trim(),
            description: String(formData.get('description') || '').trim(),
            categoryId: String(formData.get('categoryId') || ''),
            status: String(formData.get('status') || 'open'),
            location: String(formData.get('location') || '').trim(),
            deadline: String(formData.get('deadline') || ''),
            requiredSkills: parseCommaList(formData.get('requiredSkills')),
            tags: parseCommaList(formData.get('tags'))
          };

          const validation = validateFields({
            title: [{ valid: isRequired(payload.title), message: t('common.requiredField') }],
            organization: [{ valid: isRequired(payload.organization), message: t('common.requiredField') }],
            description: [{ valid: isRequired(payload.description), message: t('common.requiredField') }],
            location: [{ valid: isRequired(payload.location), message: t('common.requiredField') }],
            deadline: [{ valid: isRequired(payload.deadline), message: t('common.requiredField') }]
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
            dataService.update('opportunities', existing.id, payload);
            showNotification(t('common.updatedSuccess'), 'success');
          } else {
            dataService.create('opportunities', payload);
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
        label: t('opportunities.fieldTitle'),
        sortable: true,
        render: (row) => `
          <div>
            <p class="font-semibold text-slate-900 dark:text-white">${escapeHtml(row.title)}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(row.organization)}</p>
          </div>
        `
      },
      {
        key: 'categoryId',
        label: t('opportunities.fieldCategory'),
        sortable: true,
        render: (row) => renderCategoryBadge(dataService.getCategoryById(row.categoryId))
      },
      {
        key: 'location',
        label: t('opportunities.fieldLocation'),
        sortable: true,
        render: (row) => escapeHtml(row.location)
      },
      {
        key: 'deadline',
        label: t('opportunities.fieldDeadline'),
        sortable: true,
        render: (row) => escapeHtml(formatDate(row.deadline, locale))
      },
      {
        key: 'status',
        label: t('opportunities.fieldStatus'),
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
        const item = dataService.getById('opportunities', id);
        if (!item) {
          return;
        }
        if (action === 'view') {
          openOpportunityDetails(item);
        } else if (action === 'edit') {
          openOpportunityForm(item);
        } else if (action === 'delete') {
          openConfirmModal({
            message: t('common.confirmDeleteMessage'),
            itemLabel: item.title,
            onConfirm: () => {
              dataService.remove('opportunities', id);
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

  shell.addButton.addEventListener('click', () => openOpportunityForm());

  shell.exportButton.addEventListener('click', () => {
    const items = getFilteredItems();
    const headers = ['ID', 'Title', 'Organization', 'Category', 'Location', 'Deadline', 'Status', 'Required Skills', 'Tags'];
    const rows = items.map((item) => [
      item.id,
      item.title,
      item.organization,
      dataService.getCategoryById(item.categoryId)?.name || '',
      item.location,
      item.deadline,
      item.status,
      item.requiredSkills.join('; '),
      item.tags.join('; ')
    ]);
    exportToCsv('finderr-opportunities.csv', headers, rows);
    showNotification(t('common.exportSuccess'), 'info');
  });
}
