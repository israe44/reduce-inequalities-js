import { t } from '../i18n/language.js';
import { escapeHtml } from '../utils/helpers.js';

const STATUS_STYLES = {
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  accepted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  open: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  upcoming: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  urgent: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300',
  completed: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  closed: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  inactive: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
};

export function renderStatusBadge(status) {
  const classes = STATUS_STYLES[status] || STATUS_STYLES.completed;
  const label = t(`status.${status}`);
  return `<span class="badge-pill ${classes}">${escapeHtml(label)}</span>`;
}

export function renderCategoryBadge(category) {
  if (!category) {
    return '<span class="badge-pill bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">-</span>';
  }
  const color = category.color || '#16A34A';
  return `
    <span class="badge-pill border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
      <span class="h-2 w-2 rounded-full" style="background-color: ${escapeHtml(color)}"></span>
      <span>${escapeHtml(category.name)}</span>
    </span>
  `;
}
