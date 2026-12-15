(function () {
  const showToast = (message = '', type = 'success') => {
    const container = document.querySelector('#toast-container');
    if (!container) return;

    const palette = {
      success: 'bg-forest text-white border-forest',
      error: 'bg-red-700 text-white border-red-800',
      info: 'bg-ink text-white border-ink'
    };

    const toast = document.createElement('div');
    toast.className = `pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg border shadow-lg text-xs font-medium transition-opacity duration-200 ${palette[type] || palette.info}`;

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'text-white/80 hover:text-white shrink-0 font-bold';
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => toast.remove());

    toast.appendChild(textSpan);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 200);
    }, 3400);
  };

  const openModal = (title = '', contentNode = null, sizeClass = 'max-w-lg') => {
    const overlay = document.querySelector('#modal-overlay');
    const box = document.querySelector('#modal-box');
    const titleEl = document.querySelector('#modal-title');
    const bodyEl = document.querySelector('#modal-body');
    if (!overlay || !box || !titleEl || !bodyEl) return;

    box.className = `bg-white border border-borderwarm rounded-lg shadow-xl w-full ${sizeClass} max-h-[90vh] flex flex-col overflow-hidden`;
    titleEl.textContent = title;
    bodyEl.innerHTML = '';
    if (contentNode) bodyEl.appendChild(contentNode);
    overlay.classList.remove('hidden');
  };

  const closeModal = () => {
    const overlay = document.querySelector('#modal-overlay');
    if (overlay) overlay.classList.add('hidden');
  };

  const openConfirmModal = ({ title, message, confirmLabel, confirmVariant = 'danger', onConfirm }) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'space-y-5';

    const desc = document.createElement('p');
    desc.className = 'text-sm text-ink-muted leading-relaxed';
    desc.textContent = message;

    const actions = document.createElement('div');
    actions.className = 'flex items-center justify-end gap-2.5 pt-2';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'px-4 py-2 text-xs font-semibold text-ink border border-borderwarm rounded-md hover:bg-stonebg transition-colors';
    cancelBtn.textContent = window.i18n.t('cancel');
    cancelBtn.addEventListener('click', closeModal);

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = confirmVariant === 'danger'
      ? 'px-4 py-2 text-xs font-semibold text-white bg-terracotta hover:bg-terracotta-dark rounded-md transition-colors'
      : 'px-4 py-2 text-xs font-semibold text-white bg-forest hover:bg-forest-light rounded-md transition-colors';
    confirmBtn.textContent = confirmLabel || window.i18n.t('confirm');
    confirmBtn.addEventListener('click', () => {
      closeModal();
      if (onConfirm) onConfirm();
    });

    actions.appendChild(cancelBtn);
    actions.appendChild(confirmBtn);
    wrapper.appendChild(desc);
    wrapper.appendChild(actions);

    openModal(title, wrapper, 'max-w-md');
  };

  const createStatusBadge = (status, kind = 'initiative') => {
    const badge = document.createElement('span');
    const styles = {
      active: 'bg-[#E6F4EC] text-[#1E6B45]',
      accepted: 'bg-[#E6F4EC] text-[#1E6B45]',
      open: 'bg-[#E6F4EC] text-[#1E6B45]',
      completed: kind === 'donation' ? 'bg-[#E6F4EC] text-[#1E6B45]' : 'bg-[#E8F1F6] text-[#1D4E6B]',
      planned: 'bg-[#FEF6DF] text-[#9A6700]',
      pending: 'bg-[#FEF6DF] text-[#9A6700]',
      full: 'bg-[#FEF6DF] text-[#9A6700]',
      cancelled: 'bg-[#FBEAE9] text-[#9E2A2B]',
      failed: 'bg-[#FBEAE9] text-[#9E2A2B]',
      refused: 'bg-[#FBEAE9] text-[#9E2A2B]'
    };
    badge.className = `inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold ${styles[status] || 'bg-stonebg text-ink-muted'}`;
    if (kind === 'donation') {
      badge.textContent = window.i18n.paymentStatusLabel(status);
    } else if (kind === 'participation') {
      badge.textContent = window.i18n.participationStatusLabel(status);
    } else if (kind === 'training') {
      badge.textContent = window.i18n.trainingStatusLabel(status);
    } else {
      badge.textContent = window.i18n.statusLabel(status);
    }
    return badge;
  };

  const setSidebarOpen = (isOpen) => {
    const sidebar = document.querySelector('#sidebar');
    const backdrop = document.querySelector('#sidebar-backdrop');
    if (!sidebar || !backdrop) return;
    if (isOpen) {
      sidebar.classList.remove('max-lg:-translate-x-full', 'max-lg:rtl:translate-x-full');
      backdrop.classList.remove('hidden');
    } else {
      sidebar.classList.add('max-lg:-translate-x-full', 'max-lg:rtl:translate-x-full');
      backdrop.classList.add('hidden');
    }
  };

  window.ui = {
    showToast,
    openModal,
    closeModal,
    openConfirmModal,
    createStatusBadge,
    setSidebarOpen
  };
})();
