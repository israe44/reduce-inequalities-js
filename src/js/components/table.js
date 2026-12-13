import { t } from '../i18n/language.js';
import { escapeHtml } from '../utils/helpers.js';
import { refreshIcons } from './icons.js';

export function renderDataTable({
  container,
  columns,
  rows,
  sortKey = '',
  sortDirection = 'asc',
  onSort,
  onAction,
  emptyTitle = t('common.noResults'),
  emptyHint = t('common.noResultsHint')
}) {
  if (!container) {
    return;
  }

  if (rows.length === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center px-6 py-14 text-center">
        <span class="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <i data-lucide="inbox" class="h-6 w-6"></i>
        </span>
        <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(emptyTitle)}</p>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${escapeHtml(emptyHint)}</p>
      </div>
    `;
    refreshIcons(container);
    return;
  }

  const headerHtml = columns
    .map((col) => {
      if (!col.sortable) {
        return `<th class="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">${escapeHtml(col.label)}</th>`;
      }
      const isSorted = sortKey === col.key;
      const iconName = isSorted
        ? sortDirection === 'asc'
          ? 'arrow-up'
          : 'arrow-down'
        : 'arrow-up-down';
      return `
        <th class="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <button type="button" data-sort-key="${escapeHtml(col.key)}" class="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white">
            <span>${escapeHtml(col.label)}</span>
            <i data-lucide="${iconName}" class="h-3.5 w-3.5 ${isSorted ? 'text-brand-green' : 'opacity-60'}"></i>
          </button>
        </th>
      `;
    })
    .join('');

  const rowsHtml = rows
    .map((row) => {
      const cellsHtml = columns
        .map((col) => `<td class="px-4 py-3.5 text-sm text-slate-700 dark:text-slate-300">${col.render(row)}</td>`)
        .join('');
      return `<tr class="border-t border-slate-100 transition-colors hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-800/40">${cellsHtml}</tr>`;
    })
    .join('');

  container.innerHTML = `
    <div class="overflow-x-auto custom-scrollbar">
      <table class="w-full min-w-[720px] border-collapse">
        <thead class="bg-slate-50/90 dark:bg-slate-800/60">
          <tr>${headerHtml}</tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;

  refreshIcons(container);

  container.onclick = (event) => {
    const sortButton = event.target.closest('[data-sort-key]');
    if (sortButton && typeof onSort === 'function') {
      onSort(sortButton.dataset.sortKey);
      return;
    }

    const actionButton = event.target.closest('[data-row-action]');
    if (actionButton && typeof onAction === 'function') {
      const action = actionButton.dataset.rowAction;
      const id = actionButton.dataset.rowId;
      onAction(action, id);
    }
  };
}
