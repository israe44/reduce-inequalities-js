(function () {
  const { CITIES, TRAINING_FORMATS, DOCUMENT_CATEGORIES, UPLOAD_RULES } = window.MOUBADARA_CONFIG;

  const isValidEmail = (value = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  const isValidMoroccanPhone = (value = '') => /^(\+212|0)[5-7][\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}$/.test(value.trim());

  const formatFileSize = (bytes = 0) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('File read error'));
      reader.readAsDataURL(file);
    });

  class UserPortal {
    constructor() {
      this.currentPage = 'home';
      this.initiativeFilters = { search: '', category: 'all', city: 'all', dateFrom: '' };
      this.trainingFilters = { search: '', category: 'all', city: 'all', format: 'all' };
      this.participationFilters = { type: 'all', status: 'all' };
    }

    getSession() {
      return window.auth.getSession();
    }

    getCategoryName(categoryId) {
      const cat = window.dataStore.getById('categories', categoryId);
      return cat ? window.i18n.localizeCategory(cat.name) : '—';
    }

    getOrganizerName(organizerId) {
      const org = window.dataStore.getById('organizers', organizerId);
      return org ? `${org.name} (${org.organization})` : '—';
    }

    getUserParticipations() {
      const session = this.getSession();
      if (!session) return [];
      return window.dataStore
        .getAll('participations')
        .filter((p) => p.userEmail.toLowerCase() === session.email.toLowerCase());
    }

    hasApplied(type, targetId) {
      return this.getUserParticipations().some(
        (p) => p.type === type && p.targetId === targetId
      );
    }

    updateNotificationBadge() {
      const session = this.getSession();
      const badge = document.querySelector('#user-notif-badge');
      if (!badge || !session) return;
      const unread = window.dataStore
        .getUserNotifications(session.email)
        .filter((n) => !n.read).length;
      if (unread > 0) {
        badge.textContent = unread > 9 ? '9+' : String(unread);
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }

    render(page = 'home', onNavigate) {
      this.currentPage = page;
      this.onNavigate = onNavigate || ((next) => this.render(next));
      this.updateNotificationBadge();

      const container = document.querySelector('#user-main-content');
      if (!container) return;
      container.innerHTML = '';

      if (page === 'home') {
        this.renderHome(container);
      } else if (page === 'user-initiatives') {
        this.renderInitiatives(container);
      } else if (page === 'user-trainings') {
        this.renderTrainings(container);
      } else if (page === 'user-participations') {
        this.renderParticipations(container);
      } else if (page === 'user-profile') {
        this.renderProfile(container);
      } else if (page === 'user-notifications') {
        this.renderNotifications(container);
      } else {
        this.renderHome(container);
      }
    }

    renderHome(container) {
      const t = window.i18n.t;
      const wrapper = document.createElement('div');
      wrapper.className = 'space-y-10';

      // Hero banner
      const hero = document.createElement('section');
      hero.className = 'bg-forest text-white rounded-xl p-7 sm:p-10 relative overflow-hidden shadow-sm';
      hero.innerHTML = `
        <div class="moroccan-pattern absolute inset-0 opacity-10 pointer-events-none"></div>
        <div class="relative z-10 max-w-2xl space-y-4">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 text-white"></span>
          <h2 class="text-2xl sm:text-3xl font-bold leading-tight tracking-tight"></h2>
          <p class="text-sm sm:text-base text-white/85 leading-relaxed"></p>
          <div class="flex flex-wrap gap-3 pt-2">
            <button type="button" data-home-cta="user-initiatives" class="px-5 py-2.5 rounded-md bg-white text-forest font-semibold text-sm hover:bg-stonebg transition-colors"></button>
            <button type="button" data-home-cta="user-trainings" class="px-5 py-2.5 rounded-md bg-terracotta hover:bg-terracotta-dark text-white font-semibold text-sm transition-colors"></button>
          </div>
        </div>
      `;
      hero.querySelector('span').textContent = t('userHeroBadge');
      hero.querySelector('h2').textContent = t('userHeroTitle');
      hero.querySelector('p').textContent = t('userHeroSubtitle');
      hero.querySelector('[data-home-cta="user-initiatives"]').textContent = t('exploreInitiatives');
      hero.querySelector('[data-home-cta="user-trainings"]').textContent = t('exploreTrainings');
      hero.querySelectorAll('[data-home-cta]').forEach((btn) => {
        btn.addEventListener('click', () => this.onNavigate(btn.dataset.homeCta));
      });
      wrapper.appendChild(hero);

      // Recent Initiatives
      const recentInis = window.dataStore
        .getAll('initiatives')
        .filter((i) => i.status !== 'cancelled')
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3);

      wrapper.appendChild(
        this.buildSectionBlock(
          t('recentInitiatives'),
          t('viewAll'),
          () => this.onNavigate('user-initiatives'),
          recentInis.map((ini) => this.buildInitiativeCard(ini))
        )
      );

      // Available Free Trainings
      const openTrainings = window.dataStore
        .getAll('trainings')
        .filter((tr) => tr.status === 'open')
        .slice(0, 3);

      wrapper.appendChild(
        this.buildSectionBlock(
          t('availableTrainings'),
          t('viewAll'),
          () => this.onNavigate('user-trainings'),
          openTrainings.map((tr) => this.buildTrainingCard(tr))
        )
      );

      container.appendChild(wrapper);
    }

    buildSectionBlock(title, actionLabel, onAction, cards) {
      const section = document.createElement('section');
      section.className = 'space-y-4';

      const header = document.createElement('div');
      header.className = 'flex items-center justify-between gap-4';
      const h3 = document.createElement('h3');
      h3.className = 'text-lg sm:text-xl font-bold text-ink';
      h3.textContent = title;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'text-xs font-semibold text-forest hover:text-forest-light transition-colors';
      btn.textContent = actionLabel;
      btn.addEventListener('click', onAction);

      header.appendChild(h3);
      header.appendChild(btn);
      section.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';
      cards.forEach((c) => grid.appendChild(c));
      section.appendChild(grid);
      return section;
    }

    buildInitiativeCard(ini) {
      const t = window.i18n.t;
      const applied = this.hasApplied('initiative', ini.id);
      const canApply = (ini.status === 'active' || ini.status === 'planned') && !applied;

      const card = document.createElement('article');
      card.className = 'bg-white border border-borderwarm rounded-lg p-5 flex flex-col justify-between gap-4 shadow-sm hover:border-forest/40 transition-colors';

      const top = document.createElement('div');
      top.className = 'space-y-2.5';

      const badges = document.createElement('div');
      badges.className = 'flex items-center justify-between gap-2 flex-wrap';
      const catTag = document.createElement('span');
      catTag.className = 'text-[11px] font-semibold text-forest bg-forest-tint px-2.5 py-0.5 rounded';
      catTag.textContent = this.getCategoryName(ini.categoryId);
      badges.appendChild(catTag);
      badges.appendChild(window.ui.createStatusBadge(ini.status, 'initiative'));

      const title = document.createElement('h4');
      title.className = 'text-base font-bold text-ink leading-snug';
      title.textContent = ini.title;

      const desc = document.createElement('p');
      desc.className = 'text-xs text-ink-muted line-clamp-2 leading-relaxed';
      desc.textContent = ini.description;

      const meta = document.createElement('div');
      meta.className = 'flex items-center gap-3 text-xs text-ink-muted pt-1';
      meta.textContent = `${window.i18n.localizeCity(ini.city)} • ${window.i18n.formatDate(ini.date)}`;

      top.appendChild(badges);
      top.appendChild(title);
      top.appendChild(desc);
      top.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'flex items-center gap-2 pt-3 border-t border-borderwarm';

      const detailsBtn = document.createElement('button');
      detailsBtn.type = 'button';
      detailsBtn.className = 'flex-1 px-3 py-2 text-xs font-semibold text-ink border border-borderwarm rounded-md hover:bg-stonebg transition-colors';
      detailsBtn.textContent = t('viewDetails');
      detailsBtn.addEventListener('click', () => this.openInitiativeDetails(ini));

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.disabled = !canApply;
      applyBtn.className = applied
        ? 'flex-1 px-3 py-2 text-xs font-semibold rounded-md bg-forest-tint text-forest cursor-default'
        : canApply
          ? 'flex-1 px-3 py-2 text-xs font-semibold rounded-md bg-forest hover:bg-forest-light text-white transition-colors'
          : 'flex-1 px-3 py-2 text-xs font-semibold rounded-md bg-stonebg text-ink-muted cursor-not-allowed';
      applyBtn.textContent = applied ? t('alreadyApplied') : t('participateBtn');
      if (canApply) {
        applyBtn.addEventListener('click', () => this.openParticipationModal('initiative', ini));
      }

      actions.appendChild(detailsBtn);
      actions.appendChild(applyBtn);

      card.appendChild(top);
      card.appendChild(actions);
      return card;
    }

    buildTrainingCard(training) {
      const t = window.i18n.t;
      const applied = this.hasApplied('training', training.id);
      const canApply = training.status === 'open' && !applied;

      const card = document.createElement('article');
      card.className = 'bg-white border border-borderwarm rounded-lg p-5 flex flex-col justify-between gap-4 shadow-sm hover:border-forest/40 transition-colors';

      const top = document.createElement('div');
      top.className = 'space-y-2.5';

      const badges = document.createElement('div');
      badges.className = 'flex items-center justify-between gap-2 flex-wrap';
      const fmtTag = document.createElement('span');
      fmtTag.className = 'text-[11px] font-semibold text-terracotta bg-terracotta-tint px-2.5 py-0.5 rounded';
      fmtTag.textContent = window.i18n.formatLabel(training.format);
      badges.appendChild(fmtTag);
      badges.appendChild(window.ui.createStatusBadge(training.status, 'training'));

      const title = document.createElement('h4');
      title.className = 'text-base font-bold text-ink leading-snug';
      title.textContent = training.title;

      const desc = document.createElement('p');
      desc.className = 'text-xs text-ink-muted line-clamp-2 leading-relaxed';
      desc.textContent = training.description;

      const meta = document.createElement('div');
      meta.className = 'flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted pt-1';
      meta.textContent = `${window.i18n.localizeCity(training.city)} • ${window.i18n.formatDate(training.date)} • ${training.duration}`;

      top.appendChild(badges);
      top.appendChild(title);
      top.appendChild(desc);
      top.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'flex items-center gap-2 pt-3 border-t border-borderwarm';

      const detailsBtn = document.createElement('button');
      detailsBtn.type = 'button';
      detailsBtn.className = 'flex-1 px-3 py-2 text-xs font-semibold text-ink border border-borderwarm rounded-md hover:bg-stonebg transition-colors';
      detailsBtn.textContent = t('viewDetails');
      detailsBtn.addEventListener('click', () => this.openTrainingDetails(training));

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.disabled = !canApply;
      applyBtn.className = applied
        ? 'flex-1 px-3 py-2 text-xs font-semibold rounded-md bg-forest-tint text-forest cursor-default'
        : canApply
          ? 'flex-1 px-3 py-2 text-xs font-semibold rounded-md bg-terracotta hover:bg-terracotta-dark text-white transition-colors'
          : 'flex-1 px-3 py-2 text-xs font-semibold rounded-md bg-stonebg text-ink-muted cursor-not-allowed';
      applyBtn.textContent = applied ? t('alreadyApplied') : t('registerTrainingBtn');
      if (canApply) {
        applyBtn.addEventListener('click', () => this.openParticipationModal('training', training));
      }

      actions.appendChild(detailsBtn);
      actions.appendChild(applyBtn);

      card.appendChild(top);
      card.appendChild(actions);
      return card;
    }

    renderInitiatives(container) {
      const t = window.i18n.t;
      const categories = window.dataStore.getAll('categories');
      const wrapper = document.createElement('div');
      wrapper.className = 'space-y-6';

      // Filters bar
      const filterBar = document.createElement('div');
      filterBar.className = 'bg-white border border-borderwarm rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3';

      const searchInput = document.createElement('input');
      searchInput.type = 'search';
      searchInput.value = this.initiativeFilters.search;
      searchInput.placeholder = t('searchPlaceholder');
      searchInput.className = 'lg:col-span-2 px-3 py-2 text-sm bg-white border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest';

      const catSelect = this.createSelect(
        [{ value: 'all', label: t('allCategories') }, ...categories.map((c) => ({ value: c.id, label: window.i18n.localizeCategory(c.name) }))],
        this.initiativeFilters.category
      );

      const citySelect = this.createSelect(
        [{ value: 'all', label: t('all') }, ...CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) }))],
        this.initiativeFilters.city
      );

      const dateInput = document.createElement('input');
      dateInput.type = 'date';
      dateInput.value = this.initiativeFilters.dateFrom;
      dateInput.title = t('filterFromDate');
      dateInput.className = 'px-3 py-2 text-sm bg-white border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest';

      filterBar.appendChild(searchInput);
      filterBar.appendChild(catSelect);
      filterBar.appendChild(citySelect);
      filterBar.appendChild(dateInput);

      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';

      const refreshGrid = () => {
        const q = this.initiativeFilters.search.trim().toLowerCase();
        const filtered = window.dataStore
          .getAll('initiatives')
          .filter((item) => {
            if (q && !`${item.title} ${item.description} ${item.city}`.toLowerCase().includes(q)) return false;
            if (this.initiativeFilters.category !== 'all' && item.categoryId !== this.initiativeFilters.category) return false;
            if (this.initiativeFilters.city !== 'all' && item.city !== this.initiativeFilters.city) return false;
            if (this.initiativeFilters.dateFrom && item.date < this.initiativeFilters.dateFrom) return false;
            return true;
          })
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        grid.innerHTML = '';
        if (filtered.length === 0) {
          grid.appendChild(this.buildEmptyState(t('noResults')));
          return;
        }
        filtered.forEach((ini) => grid.appendChild(this.buildInitiativeCard(ini)));
      };

      searchInput.addEventListener('input', (e) => {
        this.initiativeFilters.search = e.target.value;
        refreshGrid();
      });
      catSelect.addEventListener('change', (e) => {
        this.initiativeFilters.category = e.target.value;
        refreshGrid();
      });
      citySelect.addEventListener('change', (e) => {
        this.initiativeFilters.city = e.target.value;
        refreshGrid();
      });
      dateInput.addEventListener('change', (e) => {
        this.initiativeFilters.dateFrom = e.target.value;
        refreshGrid();
      });

      wrapper.appendChild(filterBar);
      wrapper.appendChild(grid);
      container.appendChild(wrapper);
      refreshGrid();
    }

    renderTrainings(container) {
      const t = window.i18n.t;
      const categories = window.dataStore.getAll('categories');
      const wrapper = document.createElement('div');
      wrapper.className = 'space-y-6';

      const filterBar = document.createElement('div');
      filterBar.className = 'bg-white border border-borderwarm rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3';

      const searchInput = document.createElement('input');
      searchInput.type = 'search';
      searchInput.value = this.trainingFilters.search;
      searchInput.placeholder = t('searchPlaceholder');
      searchInput.className = 'lg:col-span-2 px-3 py-2 text-sm bg-white border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest';

      const catSelect = this.createSelect(
        [{ value: 'all', label: t('allCategories') }, ...categories.map((c) => ({ value: c.id, label: window.i18n.localizeCategory(c.name) }))],
        this.trainingFilters.category
      );

      const citySelect = this.createSelect(
        [{ value: 'all', label: t('all') }, ...CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) }))],
        this.trainingFilters.city
      );

      const formatSelect = this.createSelect(
        [{ value: 'all', label: t('filterFormat') }, ...TRAINING_FORMATS.map((f) => ({ value: f, label: window.i18n.formatLabel(f) }))],
        this.trainingFilters.format
      );

      filterBar.appendChild(searchInput);
      filterBar.appendChild(catSelect);
      filterBar.appendChild(citySelect);
      filterBar.appendChild(formatSelect);

      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';

      const refreshGrid = () => {
        const q = this.trainingFilters.search.trim().toLowerCase();
        const filtered = window.dataStore.getAll('trainings').filter((item) => {
          if (q && !`${item.title} ${item.description} ${item.instructor}`.toLowerCase().includes(q)) return false;
          if (this.trainingFilters.category !== 'all' && item.categoryId !== this.trainingFilters.category) return false;
          if (this.trainingFilters.city !== 'all' && item.city !== this.trainingFilters.city) return false;
          if (this.trainingFilters.format !== 'all' && item.format !== this.trainingFilters.format) return false;
          return true;
        });

        grid.innerHTML = '';
        if (filtered.length === 0) {
          grid.appendChild(this.buildEmptyState(t('noTrainings')));
          return;
        }
        filtered.forEach((tr) => grid.appendChild(this.buildTrainingCard(tr)));
      };

      searchInput.addEventListener('input', (e) => {
        this.trainingFilters.search = e.target.value;
        refreshGrid();
      });
      catSelect.addEventListener('change', (e) => {
        this.trainingFilters.category = e.target.value;
        refreshGrid();
      });
      citySelect.addEventListener('change', (e) => {
        this.trainingFilters.city = e.target.value;
        refreshGrid();
      });
      formatSelect.addEventListener('change', (e) => {
        this.trainingFilters.format = e.target.value;
        refreshGrid();
      });

      wrapper.appendChild(filterBar);
      wrapper.appendChild(grid);
      container.appendChild(wrapper);
      refreshGrid();
    }

    openInitiativeDetails(ini) {
      const t = window.i18n.t;
      const body = document.createElement('div');
      body.className = 'space-y-4 text-sm';

      const rows = [
        [t('fieldCategory'), this.getCategoryName(ini.categoryId)],
        [t('fieldCity'), window.i18n.localizeCity(ini.city)],
        [t('fieldDate'), window.i18n.formatDate(ini.date)],
        [t('fieldOrganizer'), this.getOrganizerName(ini.organizerId)]
      ];

      const desc = document.createElement('p');
      desc.className = 'text-ink-muted leading-relaxed';
      desc.textContent = ini.description;
      body.appendChild(desc);

      const metaList = document.createElement('div');
      metaList.className = 'bg-stonebg rounded-md p-3.5 space-y-2 border border-borderwarm';
      rows.forEach(([label, val]) => {
        const row = document.createElement('div');
        row.className = 'flex justify-between gap-4 text-xs';
        row.innerHTML = `<span class="font-medium text-ink-muted"></span><span class="font-semibold text-ink text-end"></span>`;
        row.children[0].textContent = label;
        row.children[1].textContent = val;
        metaList.appendChild(row);
      });
      body.appendChild(metaList);

      const applied = this.hasApplied('initiative', ini.id);
      if ((ini.status === 'active' || ini.status === 'planned') && !applied) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full py-2.5 px-4 bg-forest hover:bg-forest-light text-white text-xs font-semibold rounded-md transition-colors';
        btn.textContent = t('participateBtn');
        btn.addEventListener('click', () => {
          window.ui.closeModal();
          this.openParticipationModal('initiative', ini);
        });
        body.appendChild(btn);
      }

      window.ui.openModal(ini.title, body, 'max-w-lg');
    }

    openTrainingDetails(training) {
      const t = window.i18n.t;
      const body = document.createElement('div');
      body.className = 'space-y-4 text-sm';

      const desc = document.createElement('p');
      desc.className = 'text-ink-muted leading-relaxed';
      desc.textContent = training.description;
      body.appendChild(desc);

      const rows = [
        [t('fieldCategory'), this.getCategoryName(training.categoryId)],
        [t('fieldFormat'), window.i18n.formatLabel(training.format)],
        [t('fieldCity'), window.i18n.localizeCity(training.city)],
        [t('fieldDate'), window.i18n.formatDate(training.date)],
        [t('fieldDuration'), training.duration],
        [t('fieldInstructor'), training.instructor],
        [t('fieldCapacity'), String(training.capacity)]
      ];

      const metaList = document.createElement('div');
      metaList.className = 'bg-stonebg rounded-md p-3.5 space-y-2 border border-borderwarm';
      rows.forEach(([label, val]) => {
        const row = document.createElement('div');
        row.className = 'flex justify-between gap-4 text-xs';
        row.innerHTML = `<span class="font-medium text-ink-muted"></span><span class="font-semibold text-ink text-end"></span>`;
        row.children[0].textContent = label;
        row.children[1].textContent = val;
        metaList.appendChild(row);
      });
      body.appendChild(metaList);

      const applied = this.hasApplied('training', training.id);
      if (training.status === 'open' && !applied) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full py-2.5 px-4 bg-terracotta hover:bg-terracotta-dark text-white text-xs font-semibold rounded-md transition-colors';
        btn.textContent = t('registerTrainingBtn');
        btn.addEventListener('click', () => {
          window.ui.closeModal();
          this.openParticipationModal('training', training);
        });
        body.appendChild(btn);
      }

      window.ui.openModal(training.title, body, 'max-w-lg');
    }

    openParticipationModal(type, target) {
      const t = window.i18n.t;
      const session = this.getSession();
      const profile = window.dataStore.getProfile(session.email, session.name);
      const attachedDocs = [];

      const form = document.createElement('form');
      form.className = 'space-y-4';
      form.noValidate = true;

      form.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-ink mb-1" data-lbl="fullName"></label>
            <input name="fullName" type="text" required class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest">
          </div>
          <div>
            <label class="block text-xs font-semibold text-ink mb-1" data-lbl="email"></label>
            <input name="email" type="email" required class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest">
          </div>
          <div>
            <label class="block text-xs font-semibold text-ink mb-1" data-lbl="phone"></label>
            <input name="phone" type="tel" placeholder="+212 661-000000" required class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest">
          </div>
          <div>
            <label class="block text-xs font-semibold text-ink mb-1" data-lbl="city"></label>
            <select name="city" class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"></select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-ink mb-1" data-lbl="motivation"></label>
          <textarea name="motivation" rows="3" required class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"></textarea>
        </div>
      `;

      form.querySelector('[data-lbl="fullName"]').textContent = t('fieldFullName');
      form.querySelector('[data-lbl="email"]').textContent = t('fieldEmail');
      form.querySelector('[data-lbl="phone"]').textContent = t('fieldPhone');
      form.querySelector('[data-lbl="city"]').textContent = t('fieldCity');
      form.querySelector('[data-lbl="motivation"]').textContent = t('fieldMotivation');
      form.querySelector('[name="motivation"]').placeholder = t('motivationPlaceholder');

      form.querySelector('[name="fullName"]').value = profile.fullName || session.name;
      form.querySelector('[name="email"]').value = profile.email || session.email;
      form.querySelector('[name="phone"]').value = profile.phone || '';

      const citySelect = form.querySelector('[name="city"]');
      CITIES.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = window.i18n.localizeCity(c);
        if (c === profile.city) opt.selected = true;
        citySelect.appendChild(opt);
      });

      // Document uploader section
      const docBox = document.createElement('div');
      docBox.className = 'p-3.5 bg-stonebg border border-borderwarm rounded-md space-y-3';

      const docTitle = document.createElement('p');
      docTitle.className = 'text-xs font-bold text-ink';
      docTitle.textContent = t('documentsSectionTitle');

      const docHint = document.createElement('p');
      docHint.className = 'text-[11px] text-ink-muted';
      docHint.textContent = t('documentsHint');

      const uploadRow = document.createElement('div');
      uploadRow.className = 'flex flex-wrap items-center gap-2';

      const catSelect = this.createSelect(
        DOCUMENT_CATEGORIES.map((cat) => ({ value: cat, label: window.i18n.docCategoryLabel(cat) })),
        'cin'
      );
      catSelect.className = 'px-2.5 py-1.5 text-xs bg-white border border-borderwarm rounded-md';

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.pdf,.jpg,.jpeg,.png';
      fileInput.className = 'hidden';

      const uploadBtn = document.createElement('button');
      uploadBtn.type = 'button';
      uploadBtn.className = 'px-3 py-1.5 text-xs font-semibold bg-white border border-borderwarm rounded-md hover:border-forest text-ink transition-colors';
      uploadBtn.textContent = t('uploadDocBtn');
      uploadBtn.addEventListener('click', () => fileInput.click());

      uploadRow.appendChild(catSelect);
      uploadRow.appendChild(uploadBtn);
      uploadRow.appendChild(fileInput);

      const docList = document.createElement('div');
      docList.className = 'space-y-1.5';

      const renderDocList = () => {
        docList.innerHTML = '';
        attachedDocs.forEach((doc, idx) => {
          const item = document.createElement('div');
          item.className = 'flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded border border-borderwarm text-xs';
          const info = document.createElement('span');
          info.className = 'truncate text-ink';
          info.textContent = `[${window.i18n.docCategoryLabel(doc.category)}] ${doc.name} (${formatFileSize(doc.size)})`;

          const rmBtn = document.createElement('button');
          rmBtn.type = 'button';
          rmBtn.className = 'text-terracotta font-semibold shrink-0 hover:underline';
          rmBtn.textContent = '×';
          rmBtn.addEventListener('click', () => {
            attachedDocs.splice(idx, 1);
            renderDocList();
          });

          item.appendChild(info);
          item.appendChild(rmBtn);
          docList.appendChild(item);
        });
      };

      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        fileInput.value = '';
        if (!file) return;
        const validation = this.validateDocumentFile(file);
        if (!validation.ok) {
          window.ui.showToast(t(validation.key), 'error');
          return;
        }
        const dataUrl = await readFileAsDataUrl(file);
        attachedDocs.push({
          id: `doc-${Date.now()}`,
          name: file.name,
          type: file.type,
          size: file.size,
          category: catSelect.value,
          dataUrl,
          uploadedAt: new Date().toISOString().slice(0, 10)
        });
        renderDocList();
      });

      docBox.appendChild(docTitle);
      docBox.appendChild(docHint);
      docBox.appendChild(uploadRow);

      // Reuse saved profile documents if any
      if (profile.documents && profile.documents.length > 0) {
        const reuseWrap = document.createElement('div');
        reuseWrap.className = 'pt-1 space-y-1';
        const reuseLabel = document.createElement('p');
        reuseLabel.className = 'text-[11px] font-semibold text-ink-muted';
        reuseLabel.textContent = t('reuseSavedDocs');
        reuseWrap.appendChild(reuseLabel);

        profile.documents.forEach((savedDoc) => {
          const chkRow = document.createElement('label');
          chkRow.className = 'flex items-center gap-2 text-xs text-ink cursor-pointer';
          const chk = document.createElement('input');
          chk.type = 'checkbox';
          chk.className = 'rounded border-borderwarm text-forest focus:ring-forest';
          chk.addEventListener('change', () => {
            if (chk.checked) {
              if (!attachedDocs.some((d) => d.id === savedDoc.id)) attachedDocs.push(savedDoc);
            } else {
              const idx = attachedDocs.findIndex((d) => d.id === savedDoc.id);
              if (idx >= 0) attachedDocs.splice(idx, 1);
            }
            renderDocList();
          });
          const span = document.createElement('span');
          span.textContent = `[${window.i18n.docCategoryLabel(savedDoc.category)}] ${savedDoc.name}`;
          chkRow.appendChild(chk);
          chkRow.appendChild(span);
          reuseWrap.appendChild(chkRow);
        });
        docBox.appendChild(reuseWrap);
      }

      docBox.appendChild(docList);
      form.appendChild(docBox);

      const errEl = document.createElement('p');
      errEl.className = 'hidden text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2';
      form.appendChild(errEl);

      const footer = document.createElement('div');
      footer.className = 'flex justify-end gap-2.5 pt-2';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'px-4 py-2 text-xs font-semibold text-ink border border-borderwarm rounded-md hover:bg-stonebg';
      cancelBtn.textContent = t('cancel');
      cancelBtn.addEventListener('click', window.ui.closeModal);

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'px-4 py-2 text-xs font-semibold text-white bg-forest hover:bg-forest-light rounded-md';
      submitBtn.textContent = type === 'training' ? t('registerTrainingBtn') : t('participateBtn');

      footer.appendChild(cancelBtn);
      footer.appendChild(submitBtn);
      form.appendChild(footer);

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fullName = form.querySelector('[name="fullName"]').value.trim();
        const email = form.querySelector('[name="email"]').value.trim();
        const phone = form.querySelector('[name="phone"]').value.trim();
        const city = form.querySelector('[name="city"]').value;
        const motivation = form.querySelector('[name="motivation"]').value.trim();

        if (fullName.length < 3 || !isValidEmail(email) || !isValidMoroccanPhone(phone)) {
          errEl.textContent = !isValidEmail(email)
            ? t('errInvalidEmail')
            : !isValidMoroccanPhone(phone)
              ? t('errInvalidPhone')
              : t('errMinLength', { min: 3 });
          errEl.classList.remove('hidden');
          return;
        }
        if (motivation.length < 10) {
          errEl.textContent = t('errMotivationRequired');
          errEl.classList.remove('hidden');
          return;
        }

        window.dataStore.create('participations', {
          type,
          targetId: target.id,
          userEmail: session.email.toLowerCase(),
          fullName,
          email,
          phone,
          city,
          motivation,
          documents: attachedDocs,
          status: 'pending',
          createdAt: new Date().toISOString().slice(0, 10)
        });

        window.dataStore.addNotification({
          userEmail: session.email,
          titleKey: 'notifRegisteredTitle',
          message: `${target.title} — ${t('statusPending')}`,
          type: 'registration'
        });

        window.ui.closeModal();
        window.ui.showToast(t('participationSubmitted'), 'success');
        this.render(this.currentPage, this.onNavigate);
      });

      window.ui.openModal(`${type === 'training' ? t('typeTraining') : t('typeInitiative')}: ${target.title}`, form, 'max-w-lg');
    }

    validateDocumentFile(file) {
      if (!UPLOAD_RULES.ALLOWED_TYPES.includes(file.type)) {
        return { ok: false, key: 'errDocType' };
      }
      if (file.size > UPLOAD_RULES.MAX_SIZE_BYTES) {
        return { ok: false, key: 'errDocSize' };
      }
      return { ok: true };
    }

    renderParticipations(container) {
      const t = window.i18n.t;
      const wrapper = document.createElement('div');
      wrapper.className = 'space-y-5';

      const filterBar = document.createElement('div');
      filterBar.className = 'bg-white border border-borderwarm rounded-lg p-4 flex flex-wrap items-center gap-3';

      const typeSelect = this.createSelect(
        [
          { value: 'all', label: t('allTypes') },
          { value: 'initiative', label: t('typeInitiative') },
          { value: 'training', label: t('typeTraining') }
        ],
        this.participationFilters.type
      );

      const statusSelect = this.createSelect(
        [
          { value: 'all', label: t('allStatuses') },
          { value: 'pending', label: t('statusPending') },
          { value: 'accepted', label: t('statusAccepted') },
          { value: 'refused', label: t('statusRefused') }
        ],
        this.participationFilters.status
      );

      filterBar.appendChild(typeSelect);
      filterBar.appendChild(statusSelect);
      wrapper.appendChild(filterBar);

      const list = document.createElement('div');
      list.className = 'space-y-3';

      const refreshList = () => {
        const items = this.getUserParticipations().filter((p) => {
          if (this.participationFilters.type !== 'all' && p.type !== this.participationFilters.type) return false;
          if (this.participationFilters.status !== 'all' && p.status !== this.participationFilters.status) return false;
          return true;
        });

        list.innerHTML = '';
        if (items.length === 0) {
          list.appendChild(this.buildEmptyState(t('noParticipations')));
          return;
        }

        items.forEach((p) => {
          const target = p.type === 'training'
            ? window.dataStore.getById('trainings', p.targetId)
            : window.dataStore.getById('initiatives', p.targetId);
          const targetTitle = target ? target.title : '—';

          const card = document.createElement('div');
          card.className = 'bg-white border border-borderwarm rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4';

          const info = document.createElement('div');
          info.className = 'space-y-1.5 min-w-0';

          const topLine = document.createElement('div');
          topLine.className = 'flex items-center gap-2 flex-wrap';
          const typeTag = document.createElement('span');
          typeTag.className = 'text-[11px] font-semibold px-2 py-0.5 rounded bg-stonebg text-ink border border-borderwarm';
          typeTag.textContent = p.type === 'training' ? t('typeTraining') : t('typeInitiative');
          topLine.appendChild(typeTag);
          topLine.appendChild(window.ui.createStatusBadge(p.status, 'participation'));

          const titleEl = document.createElement('h4');
          titleEl.className = 'text-sm font-bold text-ink truncate';
          titleEl.textContent = targetTitle;

          const meta = document.createElement('p');
          meta.className = 'text-xs text-ink-muted';
          meta.textContent = `${window.i18n.formatDate(p.createdAt)} • ${t('fieldDocuments')}: ${(p.documents || []).length}`;

          info.appendChild(topLine);
          info.appendChild(titleEl);
          info.appendChild(meta);

          const actions = document.createElement('div');
          actions.className = 'flex items-center gap-2 shrink-0';

          if (p.status === 'pending') {
            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'px-3 py-1.5 text-xs font-semibold text-terracotta border border-terracotta/30 rounded-md hover:bg-terracotta-tint transition-colors';
            cancelBtn.textContent = t('cancelParticipation');
            cancelBtn.addEventListener('click', () => {
              window.ui.openConfirmModal({
                title: t('cancelParticipation'),
                message: targetTitle,
                confirmLabel: t('confirm'),
                onConfirm: () => {
                  window.dataStore.remove('participations', p.id);
                  window.ui.showToast(t('participationCancelled'), 'info');
                  refreshList();
                }
              });
            });
            actions.appendChild(cancelBtn);
          }

          card.appendChild(info);
          card.appendChild(actions);
          list.appendChild(card);
        });
      };

      typeSelect.addEventListener('change', (e) => {
        this.participationFilters.type = e.target.value;
        refreshList();
      });
      statusSelect.addEventListener('change', (e) => {
        this.participationFilters.status = e.target.value;
        refreshList();
      });

      wrapper.appendChild(list);
      container.appendChild(wrapper);
      refreshList();
    }

    renderProfile(container) {
      const t = window.i18n.t;
      const session = this.getSession();
      const profile = window.dataStore.getProfile(session.email, session.name);

      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6';

      // Personal Info Form
      const infoCard = document.createElement('div');
      infoCard.className = 'lg:col-span-7 bg-white border border-borderwarm rounded-lg p-6 space-y-4';

      const infoTitle = document.createElement('h3');
      infoTitle.className = 'text-base font-bold text-ink';
      infoTitle.textContent = t('profilePersonalInfo');
      infoCard.appendChild(infoTitle);

      const form = document.createElement('form');
      form.className = 'space-y-4';
      form.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-ink mb-1" data-lbl="fullName"></label>
            <input name="fullName" type="text" required class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest">
          </div>
          <div>
            <label class="block text-xs font-semibold text-ink mb-1" data-lbl="email"></label>
            <input name="email" type="email" disabled class="w-full px-3 py-2 text-sm bg-stonebg text-ink-muted border border-borderwarm rounded-md">
          </div>
          <div>
            <label class="block text-xs font-semibold text-ink mb-1" data-lbl="phone"></label>
            <input name="phone" type="tel" class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest">
          </div>
          <div>
            <label class="block text-xs font-semibold text-ink mb-1" data-lbl="city"></label>
            <select name="city" class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"></select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-ink mb-1" data-lbl="skills"></label>
          <input name="skills" type="text" class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest">
        </div>
        <div>
          <label class="block text-xs font-semibold text-ink mb-1" data-lbl="bio"></label>
          <textarea name="bio" rows="3" class="w-full px-3 py-2 text-sm border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"></textarea>
        </div>
        <button type="submit" class="px-5 py-2.5 text-xs font-semibold text-white bg-forest hover:bg-forest-light rounded-md transition-colors"></button>
      `;

      form.querySelector('[data-lbl="fullName"]').textContent = t('fieldFullName');
      form.querySelector('[data-lbl="email"]').textContent = t('fieldEmail');
      form.querySelector('[data-lbl="phone"]').textContent = t('fieldPhone');
      form.querySelector('[data-lbl="city"]').textContent = t('fieldCity');
      form.querySelector('[data-lbl="skills"]').textContent = t('profileSkills');
      form.querySelector('[data-lbl="bio"]').textContent = t('profileBio');
      form.querySelector('button[type="submit"]').textContent = t('saveProfileBtn');

      form.querySelector('[name="fullName"]').value = profile.fullName || session.name;
      form.querySelector('[name="email"]').value = profile.email;
      form.querySelector('[name="phone"]').value = profile.phone || '';
      form.querySelector('[name="skills"]').value = profile.skills || '';
      form.querySelector('[name="bio"]').value = profile.bio || '';

      const citySelect = form.querySelector('[name="city"]');
      CITIES.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = window.i18n.localizeCity(c);
        if (c === profile.city) opt.selected = true;
        citySelect.appendChild(opt);
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fullName = form.querySelector('[name="fullName"]').value.trim();
        const phone = form.querySelector('[name="phone"]').value.trim();
        if (fullName.length < 3) {
          window.ui.showToast(t('errMinLength', { min: 3 }), 'error');
          return;
        }
        if (phone && !isValidMoroccanPhone(phone)) {
          window.ui.showToast(t('errInvalidPhone'), 'error');
          return;
        }
        window.dataStore.saveProfile(session.email, {
          fullName,
          phone,
          city: form.querySelector('[name="city"]').value,
          skills: form.querySelector('[name="skills"]').value.trim(),
          bio: form.querySelector('[name="bio"]').value.trim()
        });
        window.ui.showToast(t('profileSaved'), 'success');
      });

      infoCard.appendChild(form);
      grid.appendChild(infoCard);

      // Saved Documents Card
      const docsCard = document.createElement('div');
      docsCard.className = 'lg:col-span-5 bg-white border border-borderwarm rounded-lg p-6 space-y-4 h-fit';

      const docsTitle = document.createElement('h3');
      docsTitle.className = 'text-base font-bold text-ink';
      docsTitle.textContent = t('profileSavedDocs');

      const docsHint = document.createElement('p');
      docsHint.className = 'text-xs text-ink-muted';
      docsHint.textContent = t('documentsHint');

      const uploadRow = document.createElement('div');
      uploadRow.className = 'flex flex-wrap items-center gap-2';

      const catSelect = this.createSelect(
        DOCUMENT_CATEGORIES.map((cat) => ({ value: cat, label: window.i18n.docCategoryLabel(cat) })),
        'cin'
      );
      catSelect.className = 'px-2.5 py-2 text-xs bg-white border border-borderwarm rounded-md';

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.pdf,.jpg,.jpeg,.png';
      fileInput.className = 'hidden';

      const uploadBtn = document.createElement('button');
      uploadBtn.type = 'button';
      uploadBtn.className = 'px-3.5 py-2 text-xs font-semibold bg-forest text-white rounded-md hover:bg-forest-light transition-colors';
      uploadBtn.textContent = t('uploadDocBtn');
      uploadBtn.addEventListener('click', () => fileInput.click());

      uploadRow.appendChild(catSelect);
      uploadRow.appendChild(uploadBtn);
      uploadRow.appendChild(fileInput);

      const docsList = document.createElement('div');
      docsList.className = 'space-y-2 pt-2';

      const renderSavedDocs = () => {
        const latest = window.dataStore.getProfile(session.email, session.name);
        docsList.innerHTML = '';
        if (!latest.documents || latest.documents.length === 0) {
          const empty = document.createElement('p');
          empty.className = 'text-xs text-ink-muted';
          empty.textContent = t('noSavedDocs');
          docsList.appendChild(empty);
          return;
        }
        latest.documents.forEach((doc) => {
          const row = document.createElement('div');
          row.className = 'flex items-center justify-between gap-2 p-2.5 rounded-md bg-stonebg border border-borderwarm text-xs';

          const left = document.createElement('div');
          left.className = 'min-w-0';
          const title = document.createElement('p');
          title.className = 'font-semibold text-ink truncate';
          title.textContent = doc.name;
          const sub = document.createElement('p');
          sub.className = 'text-[11px] text-ink-muted';
          sub.textContent = `${window.i18n.docCategoryLabel(doc.category)} • ${formatFileSize(doc.size)}`;
          left.appendChild(title);
          left.appendChild(sub);

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2 shrink-0';

          if (doc.dataUrl) {
            const dl = document.createElement('a');
            dl.href = doc.dataUrl;
            dl.download = doc.name;
            dl.className = 'text-forest font-semibold hover:underline';
            dl.textContent = '↓';
            right.appendChild(dl);
          }

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'text-terracotta font-semibold hover:underline';
          delBtn.textContent = t('delete');
          delBtn.addEventListener('click', () => {
            const updatedDocs = latest.documents.filter((d) => d.id !== doc.id);
            window.dataStore.saveProfile(session.email, { documents: updatedDocs });
            window.ui.showToast(t('docDeleted'), 'info');
            renderSavedDocs();
          });
          right.appendChild(delBtn);

          row.appendChild(left);
          row.appendChild(right);
          docsList.appendChild(row);
        });
      };

      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        fileInput.value = '';
        if (!file) return;
        const validation = this.validateDocumentFile(file);
        if (!validation.ok) {
          window.ui.showToast(t(validation.key), 'error');
          return;
        }
        const dataUrl = await readFileAsDataUrl(file);
        const latest = window.dataStore.getProfile(session.email, session.name);
        const updatedDocs = [
          ...(latest.documents || []),
          {
            id: `doc-${Date.now()}`,
            name: file.name,
            type: file.type,
            size: file.size,
            category: catSelect.value,
            dataUrl,
            uploadedAt: new Date().toISOString().slice(0, 10)
          }
        ];
        window.dataStore.saveProfile(session.email, { documents: updatedDocs });
        window.ui.showToast(t('docAdded'), 'success');
        renderSavedDocs();
      });

      docsCard.appendChild(docsTitle);
      docsCard.appendChild(docsHint);
      docsCard.appendChild(uploadRow);
      docsCard.appendChild(docsList);
      grid.appendChild(docsCard);

      container.appendChild(grid);
      renderSavedDocs();
    }

    renderNotifications(container) {
      const t = window.i18n.t;
      const session = this.getSession();
      const wrapper = document.createElement('div');
      wrapper.className = 'space-y-4 max-w-3xl';

      const header = document.createElement('div');
      header.className = 'flex items-center justify-between gap-4';

      const title = document.createElement('h3');
      title.className = 'text-base font-bold text-ink';
      title.textContent = t('navNotifications');

      const markAllBtn = document.createElement('button');
      markAllBtn.type = 'button';
      markAllBtn.className = 'px-3 py-1.5 text-xs font-semibold text-forest border border-forest/30 rounded-md hover:bg-forest-tint transition-colors';
      markAllBtn.textContent = t('markAllRead');
      markAllBtn.addEventListener('click', () => {
        window.dataStore.markAllNotificationsRead(session.email);
        this.render('user-notifications', this.onNavigate);
      });

      header.appendChild(title);
      header.appendChild(markAllBtn);
      wrapper.appendChild(header);

      const notifications = window.dataStore.getUserNotifications(session.email);
      if (notifications.length === 0) {
        wrapper.appendChild(this.buildEmptyState(t('noNotifications')));
        container.appendChild(wrapper);
        return;
      }

      const list = document.createElement('div');
      list.className = 'space-y-2.5';

      notifications.forEach((n) => {
        const card = document.createElement('div');
        card.className = n.read
          ? 'bg-white border border-borderwarm rounded-lg p-4 flex items-start justify-between gap-4'
          : 'bg-forest-tint/40 border border-forest/30 rounded-lg p-4 flex items-start justify-between gap-4';

        const left = document.createElement('div');
        left.className = 'space-y-1';
        const nTitle = document.createElement('p');
        nTitle.className = 'text-xs font-bold text-ink';
        nTitle.textContent = t(n.titleKey || 'notifInfoTitle');
        const msg = document.createElement('p');
        msg.className = 'text-sm text-ink-muted';
        msg.textContent = n.message;
        const date = document.createElement('p');
        date.className = 'text-[11px] text-ink-muted';
        date.textContent = window.i18n.formatDate((n.createdAt || '').slice(0, 10));

        left.appendChild(nTitle);
        left.appendChild(msg);
        left.appendChild(date);
        card.appendChild(left);

        if (!n.read) {
          const readBtn = document.createElement('button');
          readBtn.type = 'button';
          readBtn.className = 'px-2.5 py-1 text-xs font-semibold text-forest bg-white border border-borderwarm rounded hover:border-forest shrink-0';
          readBtn.textContent = t('markRead');
          readBtn.addEventListener('click', () => {
            window.dataStore.markNotificationRead(n.id);
            this.render('user-notifications', this.onNavigate);
          });
          card.appendChild(readBtn);
        }

        list.appendChild(card);
      });

      wrapper.appendChild(list);
      container.appendChild(wrapper);
    }

    createSelect(options, selectedValue) {
      const select = document.createElement('select');
      select.className = 'px-3 py-2 text-sm bg-white border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest';
      options.forEach((optData) => {
        const opt = document.createElement('option');
        opt.value = optData.value;
        opt.textContent = optData.label;
        if (optData.value === selectedValue) opt.selected = true;
        select.appendChild(opt);
      });
      return select;
    }

    buildEmptyState(message) {
      const box = document.createElement('div');
      box.className = 'col-span-full bg-white border border-borderwarm rounded-lg p-10 text-center text-sm text-ink-muted';
      box.textContent = message;
      return box;
    }
  }

  window.userPortal = new UserPortal();
})();
