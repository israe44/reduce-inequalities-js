import { dataService } from '../services/dataService.js';
import { t } from '../i18n/language.js';
import { debounce, escapeHtml } from '../utils/helpers.js';
import { isRequired, validateFields } from '../utils/validation.js';
import { exportToCsv } from '../utils/csv.js';
import { renderCrudShell, renderRowActionButtons, paginateAndSort } from '../components/crudLayout.js';
import { renderDataTable } from '../components/table.js';
import { renderPagination } from '../components/pagination.js';
import { openModal, openConfirmModal, closeModal } from '../components/modal.js';
import { showNotification } from '../components/notification.js';

export function renderCategoriesPage(container) {
  const state = {
    search: '',
    colorFilter: 'all',
    usageFilter: 'all',
    sortKey: 'name',
    sortDirection: 'asc',
    page: 1,
    pageSize: 10
  };

  const filtersHtml = `
    <select data-filter-usage class="input-field">
      <option value="all">${escapeHtml(t('common.all'))}</option>
      <option value="with-initiatives">${escapeHtml(t('categories.fieldCount'))} > 0</option>
      <option value="empty">${escapeHtml(t('categories.fieldCount'))} = 0</option>
    </select>
    <select data-filter-color class="input-field">
      <option value="all">${escapeHtml(t('categories.fieldColor'))}: ${escapeHtml(t('common.all'))}</option>
      <option value="#16A34A">Green (#16A34A)</option>
      <option value="#7C3AED">Purple (#7C3AED)</option>
      <option value="#EA580C">Orange (#EA580C)</option>
      <option value="#0EA5E9">Blue (#0EA5E9)</option>
    </select>
  `;

  const shell = renderCrudShell({
    container,
    title: t('categories.title'),
    subtitle: t('categories.subtitle'),
    addLabel: t('categories.addTitle'),
    filtersHtml
  });

  const getEnrichedItems = () => {
    const query = state.search.trim().toLowerCase();
    return dataService
      .getAll('categories')
      .map((cat) => ({
        ...cat.toJSON(),
        initiativeCount: dataService.getInitiativeCountByCategory(cat.id)
      }))
      .filter((cat) => {
        const matchesSearch =
          !query ||
          cat.name.toLowerCase().includes(query) ||
          cat.description.toLowerCase().includes(query);
        const matchesUsage =
          state.usageFilter === 'all' ||
          (state.usageFilter === 'with-initiatives' && cat.initiativeCount > 0) ||
          (state.usageFilter === 'empty' && cat.initiativeCount === 0);
        const matchesColor =
          state.colorFilter === 'all' || cat.color.toLowerCase() === state.colorFilter.toLowerCase();
        return matchesSearch && matchesUsage && matchesColor;
      });
  };

  const openCategoryDetails = (cat) => {
    openModal({
      title: cat.name,
      size: 'sm',
      contentHtml: `
        <div class="space-y-4">
          <div class="flex items-center gap-2">
            <span class="h-4 w-4 rounded-full" style="background-color: ${escapeHtml(cat.color)}"></span>
            <span class="text-xs font-mono text-slate-500">${escapeHtml(cat.color)}</span>
          </div>
          <p class="text-sm text-slate-600 dark:text-slate-300">${escapeHtml(cat.description)}</p>
          <p class="text-xs font-semibold text-slate-700 dark:text-slate-200">${escapeHtml(t('categories.fieldCount'))}: ${cat.initiativeCount}</p>
        </div>
      `
    });
  };

  const openCategoryForm = (existing = null) => {
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? t('categories.editTitle') : t('categories.addTitle'),
      size: 'sm',
      contentHtml: `
        <form id="category-crud-form" class="space-y-4" novalidate>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('categories.fieldName'))}</label>
            <input name="name" type="text" class="input-field" value="${escapeHtml(existing?.name || '')}" />
            <p data-error="name" class="mt-1 hidden text-xs text-rose-600"></p>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('categories.fieldDescription'))}</label>
            <textarea name="description" rows="3" class="input-field">${escapeHtml(existing?.description || '')}</textarea>
            <p data-error="description" class="mt-1 hidden text-xs text-rose-600"></p>
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('categories.fieldColor'))}</label>
            <input name="color" type="color" class="h-10 w-20 cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900" value="${escapeHtml(existing?.color || '#16A34A')}" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" data-modal-close class="btn-outline">${escapeHtml(t('common.cancel'))}</button>
            <button type="submit" class="btn-primary">${escapeHtml(t('common.save'))}</button>
          </div>
        </form>
      `,
      onMount: (body) => {
        const form = body.querySelector('#category-crud-form');
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const formData = new FormData(form);
          const payload = {
            name: String(formData.get('name') || '').trim(),
            description: String(formData.get('description') || '').trim(),
            color: String(formData.get('color') || '#16A34A')
          };

          const validation = validateFields({
            name: [{ valid: isRequired(payload.name), message: t('common.requiredField') }],
            description: [{ valid: isRequired(payload.description), message: t('common.requiredField') }]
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
            dataService.update('categories', existing.id, payload);
            showNotification(t('common.updatedSuccess'), 'success');
          } else {
            dataService.create('categories', payload);
            showNotification(t('common.createdSuccess'), 'success');
          }
          closeModal();
          renderTable();
        });
      }
    });
  };

  const renderTable = () => {
    const filtered = getEnrichedItems();
    const { pageItems, totalItems, safePage } = paginateAndSort(filtered, state);
    state.page = safePage;

    const columns = [
      {
        key: 'name',
        label: t('categories.fieldName'),
        sortable: true,
        render: (row) => `
          <div class="flex items-center gap-2.5">
            <span class="h-3 w-3 shrink-0 rounded-full" style="background-color: ${escapeHtml(row.color)}"></span>
            <span class="font-semibold text-slate-900 dark:text-white">${escapeHtml(row.name)}</span>
          </div>
        `
      },
      {
        key: 'description',
        label: t('categories.fieldDescription'),
        sortable: false,
        render: (row) => `<span class="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">${escapeHtml(row.description)}</span>`
      },
      {
        key: 'initiativeCount',
        label: t('categories.fieldCount'),
        sortable: true,
        render: (row) => `<span class="badge-pill bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">${row.initiativeCount}</span>`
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
        const cat = getEnrichedItems().find((item) => item.id === id) || dataService.getCategoryById(id);
        if (!cat) {
          return;
        }
        if (action === 'view') {
          openCategoryDetails(cat);
        } else if (action === 'edit') {
          openCategoryForm(cat);
        } else if (action === 'delete') {
          openConfirmModal({
            message: t('common.confirmDeleteMessage'),
            itemLabel: cat.name,
            onConfirm: () => {
              dataService.remove('categories', id);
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

  container.querySelector('[data-filter-usage]').addEventListener('change', (event) => {
    state.usageFilter = event.target.value;
    state.page = 1;
    renderTable();
  });

  container.querySelector('[data-filter-color]').addEventListener('change', (event) => {
    state.colorFilter = event.target.value;
    state.page = 1;
    renderTable();
  });

  shell.addButton.addEventListener('click', () => openCategoryForm());

  shell.exportButton.addEventListener('click', () => {
    const items = getEnrichedItems();
    const headers = ['ID', 'Name', 'Description', 'Color', 'Associated Initiatives'];
    const rows = items.map((cat) => [cat.id, cat.name, cat.description, cat.color, cat.initiativeCount]);
    exportToCsv('finderr-categories.csv', headers, rows);
    showNotification(t('common.exportSuccess'), 'info');
  });
}
