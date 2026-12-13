import { t } from '../i18n/language.js';
import { escapeHtml } from '../utils/helpers.js';
import { refreshIcons } from './icons.js';

export function renderCrudShell({
  container,
  title,
  subtitle = '',
  addLabel,
  filtersHtml
}) {
  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(title)}</h1>
          ${subtitle ? `<p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <button type="button" data-crud-export class="btn-outline">
            <i data-lucide="download" class="h-4 w-4"></i>
            <span>${escapeHtml(t('common.exportCsv'))}</span>
          </button>
          <button type="button" data-crud-add class="btn-primary">
            <i data-lucide="plus" class="h-4 w-4"></i>
            <span>${escapeHtml(addLabel)}</span>
          </button>
        </div>
      </div>

      <div class="card-surface p-4">
        <div class="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div class="relative md:col-span-2">
            <i data-lucide="search" class="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400"></i>
            <input type="search" data-crud-search class="input-field ps-9" placeholder="${escapeHtml(t('common.search'))}" />
          </div>
          ${filtersHtml}
        </div>
      </div>

      <div class="card-surface overflow-hidden">
        <div data-crud-table></div>
        <div data-crud-pagination></div>
      </div>
    </div>
  `;

  refreshIcons(container);

  return {
    searchInput: container.querySelector('[data-crud-search]'),
    tableContainer: container.querySelector('[data-crud-table]'),
    paginationContainer: container.querySelector('[data-crud-pagination]'),
    exportButton: container.querySelector('[data-crud-export]'),
    addButton: container.querySelector('[data-crud-add]')
  };
}

export function renderRowActionButtons(id, extraHtml = '') {
  return `
    <div class="flex items-center gap-1.5">
      ${extraHtml}
      <button type="button" data-row-action="view" data-row-id="${escapeHtml(id)}" class="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white" title="${escapeHtml(t('common.view'))}">
        <i data-lucide="eye" class="h-4 w-4"></i>
      </button>
      <button type="button" data-row-action="edit" data-row-id="${escapeHtml(id)}" class="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-brand-green dark:text-slate-400 dark:hover:bg-emerald-950 dark:hover:text-emerald-400" title="${escapeHtml(t('common.edit'))}">
        <i data-lucide="pencil" class="h-4 w-4"></i>
      </button>
      <button type="button" data-row-action="delete" data-row-id="${escapeHtml(id)}" class="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950 dark:hover:text-rose-400" title="${escapeHtml(t('common.delete'))}">
        <i data-lucide="trash-2" class="h-4 w-4"></i>
      </button>
    </div>
  `;
}

export function paginateAndSort(items, { sortKey, sortDirection, page, pageSize }) {
  const sorted = [...items].sort((a, b) => {
    const valA = a[sortKey] ?? '';
    const valB = b[sortKey] ?? '';
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortDirection === 'asc' ? valA - valB : valB - valA;
    }
    const comparison = String(valA).localeCompare(String(valB));
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    pageItems: sorted.slice(start, start + pageSize),
    totalItems,
    safePage
  };
}
