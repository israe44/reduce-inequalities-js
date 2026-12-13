import { refreshIcons } from './icons.js';
import { t } from '../i18n/language.js';
import { escapeHtml } from '../utils/helpers.js';

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-2xl'
};

let activeKeyHandler = null;

export function closeModal() {
  const root = document.querySelector('#modal-root');
  if (root) {
    root.innerHTML = '';
  }
  if (activeKeyHandler) {
    document.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = null;
  }
}

export function openModal({ title, contentHtml, size = 'md', onMount = null }) {
  const root = document.querySelector('#modal-root');
  if (!root) {
    return;
  }

  closeModal();

  const widthClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const backdrop = document.createElement('div');
  backdrop.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm fade-in';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  backdrop.innerHTML = `
    <div class="w-full ${widthClass} max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
      <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        <h3 class="text-lg font-bold text-slate-900 dark:text-white">${escapeHtml(title)}</h3>
        <button type="button" data-modal-close class="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200" aria-label="${escapeHtml(t('common.close'))}">
          <i data-lucide="x" class="h-5 w-5"></i>
        </button>
      </div>
      <div class="overflow-y-auto px-6 py-5 custom-scrollbar" data-modal-body>
        ${contentHtml}
      </div>
    </div>
  `;

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop || event.target.closest('[data-modal-close]')) {
      closeModal();
    }
  });

  activeKeyHandler = (event) => {
    if (event.key === 'Escape') {
      closeModal();
    }
  };
  document.addEventListener('keydown', activeKeyHandler);

  root.appendChild(backdrop);
  refreshIcons(backdrop);

  if (typeof onMount === 'function') {
    const body = backdrop.querySelector('[data-modal-body]');
    onMount(body, closeModal);
  }
}

export function openConfirmModal({
  title = t('common.confirmDeleteTitle'),
  message,
  itemLabel = '',
  confirmLabel = t('common.delete'),
  confirmVariant = 'danger',
  onConfirm
}) {
  const buttonClass = confirmVariant === 'primary' ? 'btn-primary' : 'btn-danger';

  openModal({
    title,
    size: 'sm',
    contentHtml: `
      <div class="space-y-4">
        <div class="flex items-start gap-3">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${confirmVariant === 'primary' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400'}">
            <i data-lucide="alert-triangle" class="h-5 w-5"></i>
          </span>
          <div class="space-y-1">
            <p class="text-sm text-slate-700 dark:text-slate-300">${escapeHtml(message)}</p>
            ${itemLabel ? `<p class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(itemLabel)}</p>` : ''}
            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(t('common.deleteIrreversible'))}</p>
          </div>
        </div>
        <div class="flex items-center justify-end gap-2 pt-2">
          <button type="button" data-modal-close class="btn-outline">${escapeHtml(t('common.cancel'))}</button>
          <button type="button" data-confirm-action class="${buttonClass}">${escapeHtml(confirmLabel)}</button>
        </div>
      </div>
    `,
    onMount: (body) => {
      body.querySelector('[data-confirm-action]').addEventListener('click', () => {
        closeModal();
        if (typeof onConfirm === 'function') {
          onConfirm();
        }
      });
    }
  });
}
