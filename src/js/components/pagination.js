import { t } from '../i18n/language.js';
import { escapeHtml } from '../utils/helpers.js';
import { refreshIcons } from './icons.js';

export function renderPagination({
  container,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}) {
  if (!container) {
    return;
  }

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  const pageNumbers = [];
  for (let page = 1; page <= totalPages; page += 1) {
    pageNumbers.push(page);
  }

  container.innerHTML = `
    <div class="flex flex-col gap-3 border-t border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
      <div class="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>${escapeHtml(t('common.showing'))} <strong class="text-slate-800 dark:text-slate-200">${startItem}-${endItem}</strong> ${escapeHtml(t('common.of'))} <strong class="text-slate-800 dark:text-slate-200">${totalItems}</strong></span>
        <label class="inline-flex items-center gap-2">
          <span>${escapeHtml(t('common.rowsPerPage'))}:</span>
          <select data-page-size class="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-brand-green focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            ${[10, 25, 50].map((size) => `<option value="${size}" ${size === pageSize ? 'selected' : ''}>${size}</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="flex items-center gap-1.5">
        <button type="button" data-page="${safePage - 1}" ${safePage <= 1 ? 'disabled' : ''} class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          <i data-lucide="chevron-left" class="h-3.5 w-3.5"></i>
          <span>${escapeHtml(t('common.previous'))}</span>
        </button>
        <div class="flex items-center gap-1">
          ${pageNumbers.map((page) => `
            <button type="button" data-page="${page}" class="h-7 min-w-[28px] rounded-lg px-2 text-xs font-semibold transition-colors ${page === safePage ? 'bg-brand-green text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}">
              ${page}
            </button>
          `).join('')}
        </div>
        <button type="button" data-page="${safePage + 1}" ${safePage >= totalPages ? 'disabled' : ''} class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          <span>${escapeHtml(t('common.next'))}</span>
          <i data-lucide="chevron-right" class="h-3.5 w-3.5"></i>
        </button>
      </div>
    </div>
  `;

  refreshIcons(container);

  container.querySelector('[data-page-size]').addEventListener('change', (event) => {
    onPageSizeChange(Number(event.target.value));
  });

  container.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-page]');
    if (!button || button.disabled) {
      return;
    }
    const targetPage = Number(button.dataset.page);
    if (targetPage >= 1 && targetPage <= totalPages && targetPage !== safePage) {
      onPageChange(targetPage);
    }
  });
}
