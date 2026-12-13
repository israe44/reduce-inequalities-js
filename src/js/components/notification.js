import { refreshIcons } from './icons.js';
import { escapeHtml } from '../utils/helpers.js';

const TYPE_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-emerald-900 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-100',
    iconWrap: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
    icon: 'check-circle-2'
  },
  error: {
    container: 'border-rose-200 bg-white text-rose-900 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-100',
    iconWrap: 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400',
    icon: 'alert-circle'
  },
  info: {
    container: 'border-violet-200 bg-white text-violet-900 dark:border-violet-800 dark:bg-slate-900 dark:text-violet-100',
    iconWrap: 'bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400',
    icon: 'info'
  }
};

export function showNotification(message, type = 'success', duration = 3500) {
  const root = document.querySelector('#notification-root');
  if (!root) {
    return;
  }

  const style = TYPE_STYLES[type] || TYPE_STYLES.info;
  const toast = document.createElement('div');
  toast.className = `pointer-events-auto flex items-center gap-3 rounded-2xl border p-3.5 shadow-lg fade-in ${style.container}`;
  toast.setAttribute('role', 'status');

  toast.innerHTML = `
    <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}">
      <i data-lucide="${style.icon}" class="h-4 w-4"></i>
    </span>
    <p class="flex-1 text-sm font-medium">${escapeHtml(message)}</p>
    <button type="button" class="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200" aria-label="Close">
      <i data-lucide="x" class="h-4 w-4"></i>
    </button>
  `;

  const removeToast = () => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  };

  toast.querySelector('button').addEventListener('click', removeToast);
  root.appendChild(toast);
  refreshIcons(toast);

  if (duration > 0) {
    setTimeout(removeToast, duration);
  }
}
