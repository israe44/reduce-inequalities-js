(function () {
  const {
    CITIES,
    INITIATIVE_STATUSES,
    PAYMENT_STATUSES,
    TRAINING_FORMATS,
    TRAINING_STATUSES,
    PARTICIPATION_STATUSES
  } = window.MOUBADARA_CONFIG;

  const isValidEmail = (value = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  const isValidMoroccanPhone = (value = '') => /^(\+212|0)[5-7][\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}$/.test(value.trim());

  class CrudManager {
    constructor() {
      this.currentEntity = 'initiatives';
      this.state = {
        search: '',
        filter1: 'all',
        filter2: 'all',
        sortKey: '',
        sortDir: 'asc',
        page: 1,
        perPage: 10
      };
    }

    resetViewState() {
      this.state = {
        search: '',
        filter1: 'all',
        filter2: 'all',
        sortKey: '',
        sortDir: 'asc',
        page: 1,
        perPage: 10
      };
    }

    getConfigs() {
      const store = window.dataStore;
      const t = window.i18n.t;

      const categoryName = (id) => {
        const cat = store.getById('categories', id);
        return cat ? window.i18n.localizeCategory(cat.name) : '—';
      };

      const organizerName = (id) => {
        const org = store.getById('organizers', id);
        return org ? org.name : '—';
      };

      const initiativeTitle = (id) => {
        const ini = store.getById('initiatives', id);
        return ini ? ini.title : '—';
      };

      return {
        initiatives: {
          titleKey: 'navInitiatives',
          searchFields: ['title', 'description', 'city'],
          displayName: (item) => item.title,
          filters: [
            {
              key: 'filter1',
              labelKey: 'filterCategory',
              getOptions: () => store.getAll('categories').map((c) => ({ value: c.id, label: window.i18n.localizeCategory(c.name) })),
              predicate: (item, val) => val === 'all' || item.categoryId === val
            },
            {
              key: 'filter2',
              labelKey: 'filterStatus',
              getOptions: () => INITIATIVE_STATUSES.map((s) => ({ value: s, label: window.i18n.statusLabel(s) })),
              predicate: (item, val) => val === 'all' || item.status === val
            }
          ],
          columns: [
            { key: 'title', labelKey: 'fieldTitle', sortable: true },
            { key: 'categoryId', labelKey: 'fieldCategory', sortable: true, format: (v) => categoryName(v) },
            { key: 'city', labelKey: 'fieldCity', sortable: true, format: (v) => window.i18n.localizeCity(v) },
            { key: 'date', labelKey: 'fieldDate', sortable: true, sortRaw: true, format: (v) => window.i18n.formatDate(v) },
            { key: 'status', labelKey: 'fieldStatus', sortable: true, badge: 'initiative', format: (v) => window.i18n.statusLabel(v) },
            { key: 'organizerId', labelKey: 'fieldOrganizer', sortable: true, format: (v) => organizerName(v) }
          ],
          fields: [
            { name: 'title', labelKey: 'fieldTitle', type: 'text', required: true, minLength: 3 },
            { name: 'description', labelKey: 'fieldDescription', type: 'textarea', required: true, minLength: 8 },
            { name: 'categoryId', labelKey: 'fieldCategory', type: 'select', required: true, options: () => store.getAll('categories').map((c) => ({ value: c.id, label: window.i18n.localizeCategory(c.name) })) },
            { name: 'city', labelKey: 'fieldCity', type: 'select', required: true, options: () => CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) })) },
            { name: 'date', labelKey: 'fieldDate', type: 'date', required: true },
            { name: 'status', labelKey: 'fieldStatus', type: 'select', required: true, options: () => INITIATIVE_STATUSES.map((s) => ({ value: s, label: window.i18n.statusLabel(s) })) },
            { name: 'organizerId', labelKey: 'fieldOrganizer', type: 'select', required: true, options: () => store.getAll('organizers').map((o) => ({ value: o.id, label: `${o.name} (${o.organization})` })) }
          ]
        },
        participants: {
          titleKey: 'navParticipants',
          searchFields: ['fullName', 'email', 'city', 'phone'],
          displayName: (item) => item.fullName,
          filters: [
            {
              key: 'filter1',
              labelKey: 'filterCity',
              getOptions: () => CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) })),
              predicate: (item, val) => val === 'all' || item.city === val
            },
            {
              key: 'filter2',
              labelKey: 'filterPeriod',
              getOptions: () => [
                { value: 'thisMonth', label: t('filterThisMonth') },
                { value: 'older', label: t('filterOlder') }
              ],
              predicate: (item, val) => {
                if (val === 'all') return true;
                const nowPrefix = new Date().toISOString().slice(0, 7);
                const isCurrentMonth = (item.registrationDate || '').startsWith(nowPrefix);
                return val === 'thisMonth' ? isCurrentMonth : !isCurrentMonth;
              }
            }
          ],
          columns: [
            { key: 'fullName', labelKey: 'fieldFullName', sortable: true },
            { key: 'email', labelKey: 'fieldEmail', sortable: true },
            { key: 'city', labelKey: 'fieldCity', sortable: true, format: (v) => window.i18n.localizeCity(v) },
            { key: 'phone', labelKey: 'fieldPhone', sortable: true },
            { key: 'registrationDate', labelKey: 'fieldRegistrationDate', sortable: true, sortRaw: true, format: (v) => window.i18n.formatDate(v) }
          ],
          fields: [
            { name: 'fullName', labelKey: 'fieldFullName', type: 'text', required: true, minLength: 3 },
            { name: 'email', labelKey: 'fieldEmail', type: 'email', required: true, validator: (v) => (isValidEmail(v) ? '' : t('errEmail')) },
            { name: 'city', labelKey: 'fieldCity', type: 'select', required: true, options: () => CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) })) },
            { name: 'phone', labelKey: 'fieldPhone', type: 'text', required: true, validator: (v) => (isValidMoroccanPhone(v) ? '' : t('errPhone')) },
            { name: 'registrationDate', labelKey: 'fieldRegistrationDate', type: 'date', required: true }
          ]
        },
        organizers: {
          titleKey: 'navOrganizers',
          searchFields: ['name', 'email', 'organization', 'city'],
          displayName: (item) => item.name,
          filters: [
            {
              key: 'filter1',
              labelKey: 'filterCity',
              getOptions: () => CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) })),
              predicate: (item, val) => val === 'all' || item.city === val
            },
            {
              key: 'filter2',
              labelKey: 'filterActivity',
              getOptions: () => [
                { value: 'with', label: t('filterWithInitiatives') },
                { value: 'none', label: t('filterNoInitiatives') },
                { value: 'twoPlus', label: t('filterTwoPlus') }
              ],
              predicate: (item, val) => {
                if (val === 'all') return true;
                if (val === 'with') return item.initiativesCount > 0;
                if (val === 'none') return item.initiativesCount === 0;
                return item.initiativesCount >= 2;
              }
            }
          ],
          columns: [
            { key: 'name', labelKey: 'fieldName', sortable: true },
            { key: 'email', labelKey: 'fieldEmail', sortable: true },
            { key: 'organization', labelKey: 'fieldOrganization', sortable: true },
            { key: 'city', labelKey: 'fieldCity', sortable: true, format: (v) => window.i18n.localizeCity(v) },
            { key: 'initiativesCount', labelKey: 'fieldInitiativesCount', sortable: true, numeric: true }
          ],
          fields: [
            { name: 'name', labelKey: 'fieldName', type: 'text', required: true, minLength: 3 },
            { name: 'email', labelKey: 'fieldEmail', type: 'email', required: true, validator: (v) => (isValidEmail(v) ? '' : t('errEmail')) },
            { name: 'organization', labelKey: 'fieldOrganization', type: 'text', required: true, minLength: 3 },
            { name: 'city', labelKey: 'fieldCity', type: 'select', required: true, options: () => CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) })) }
          ],
          linkedBy: 'organizerId'
        },
        donations: {
          titleKey: 'navDonations',
          searchFields: ['donor'],
          displayName: (item) => `${item.donor} (${window.i18n.formatCurrency(item.amount)})`,
          filters: [
            {
              key: 'filter1',
              labelKey: 'filterPaymentStatus',
              getOptions: () => PAYMENT_STATUSES.map((s) => ({ value: s, label: window.i18n.paymentStatusLabel(s) })),
              predicate: (item, val) => val === 'all' || item.paymentStatus === val
            },
            {
              key: 'filter2',
              labelKey: 'filterInitiative',
              getOptions: () => store.getAll('initiatives').map((i) => ({ value: i.id, label: i.title })),
              predicate: (item, val) => val === 'all' || item.initiativeId === val
            }
          ],
          columns: [
            { key: 'donor', labelKey: 'fieldDonor', sortable: true },
            { key: 'initiativeId', labelKey: 'fieldInitiative', sortable: true, format: (v) => initiativeTitle(v) },
            { key: 'amount', labelKey: 'fieldAmount', sortable: true, numeric: true, format: (v) => window.i18n.formatCurrency(v) },
            { key: 'date', labelKey: 'fieldDate', sortable: true, sortRaw: true, format: (v) => window.i18n.formatDate(v) },
            { key: 'paymentStatus', labelKey: 'fieldPaymentStatus', sortable: true, badge: 'donation', format: (v) => window.i18n.paymentStatusLabel(v) }
          ],
          fields: [
            { name: 'donor', labelKey: 'fieldDonor', type: 'text', required: true, minLength: 2 },
            { name: 'initiativeId', labelKey: 'fieldInitiative', type: 'select', required: true, options: () => store.getAll('initiatives').map((i) => ({ value: i.id, label: i.title })) },
            { name: 'amount', labelKey: 'fieldAmount', type: 'number', required: true, validator: (v) => (Number(v) > 0 ? '' : t('errAmount')) },
            { name: 'date', labelKey: 'fieldDate', type: 'date', required: true },
            { name: 'paymentStatus', labelKey: 'fieldPaymentStatus', type: 'select', required: true, options: () => PAYMENT_STATUSES.map((s) => ({ value: s, label: window.i18n.paymentStatusLabel(s) })) }
          ]
        },
        categories: {
          titleKey: 'navCategories',
          searchFields: ['name', 'description'],
          displayName: (item) => item.name,
          filters: [
            {
              key: 'filter1',
              labelKey: 'filterActivity',
              getOptions: () => [
                { value: 'with', label: t('filterWithInitiatives') },
                { value: 'none', label: t('filterNoInitiatives') }
              ],
              predicate: (item, val) => {
                if (val === 'all') return true;
                return val === 'with' ? item.initiativesCount > 0 : item.initiativesCount === 0;
              }
            },
            {
              key: 'filter2',
              labelKey: 'fieldInitiativesCount',
              getOptions: () => [
                { value: 'onePlus', label: t('filterOnePlus') },
                { value: 'threePlus', label: t('filterThreePlus') }
              ],
              predicate: (item, val) => {
                if (val === 'all') return true;
                return val === 'threePlus' ? item.initiativesCount >= 3 : item.initiativesCount >= 1;
              }
            }
          ],
          columns: [
            { key: 'name', labelKey: 'fieldCategoryName', sortable: true, format: (v) => window.i18n.localizeCategory(v) },
            { key: 'description', labelKey: 'fieldDescription', sortable: false },
            { key: 'initiativesCount', labelKey: 'fieldInitiativesCount', sortable: true, numeric: true }
          ],
          fields: [
            { name: 'name', labelKey: 'fieldCategoryName', type: 'text', required: true, minLength: 3 },
            { name: 'description', labelKey: 'fieldDescription', type: 'textarea', required: true, minLength: 6 }
          ],
          linkedBy: 'categoryId'
        },
        trainings: {
          titleKey: 'navTrainings',
          searchFields: ['title', 'description', 'instructor', 'city'],
          displayName: (item) => item.title,
          filters: [
            {
              key: 'filter1',
              labelKey: 'filterCategory',
              getOptions: () => store.getAll('categories').map((c) => ({ value: c.id, label: window.i18n.localizeCategory(c.name) })),
              predicate: (item, val) => val === 'all' || item.categoryId === val
            },
            {
              key: 'filter2',
              labelKey: 'filterFormat',
              getOptions: () => TRAINING_FORMATS.map((f) => ({ value: f, label: window.i18n.formatLabel(f) })),
              predicate: (item, val) => val === 'all' || item.format === val
            }
          ],
          columns: [
            { key: 'title', labelKey: 'fieldTitle', sortable: true },
            { key: 'categoryId', labelKey: 'fieldCategory', sortable: true, format: (v) => categoryName(v) },
            { key: 'city', labelKey: 'fieldCity', sortable: true, format: (v) => window.i18n.localizeCity(v) },
            { key: 'date', labelKey: 'fieldDate', sortable: true, sortRaw: true, format: (v) => window.i18n.formatDate(v) },
            { key: 'format', labelKey: 'fieldFormat', sortable: true, format: (v) => window.i18n.formatLabel(v) },
            { key: 'status', labelKey: 'fieldStatus', sortable: true, badge: 'training', format: (v) => window.i18n.trainingStatusLabel(v) }
          ],
          fields: [
            { name: 'title', labelKey: 'fieldTitle', type: 'text', required: true, minLength: 3 },
            { name: 'description', labelKey: 'fieldDescription', type: 'textarea', required: true, minLength: 8 },
            { name: 'categoryId', labelKey: 'fieldCategory', type: 'select', required: true, options: () => store.getAll('categories').map((c) => ({ value: c.id, label: window.i18n.localizeCategory(c.name) })) },
            { name: 'city', labelKey: 'fieldCity', type: 'select', required: true, options: () => CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) })) },
            { name: 'date', labelKey: 'fieldDate', type: 'date', required: true },
            { name: 'duration', labelKey: 'fieldDuration', type: 'text', required: true, minLength: 2 },
            { name: 'format', labelKey: 'fieldFormat', type: 'select', required: true, options: () => TRAINING_FORMATS.map((f) => ({ value: f, label: window.i18n.formatLabel(f) })) },
            { name: 'instructor', labelKey: 'fieldInstructor', type: 'text', required: true, minLength: 3 },
            { name: 'capacity', labelKey: 'fieldCapacity', type: 'number', required: true, min: 1 },
            { name: 'status', labelKey: 'fieldStatus', type: 'select', required: true, options: () => TRAINING_STATUSES.map((s) => ({ value: s, label: window.i18n.trainingStatusLabel(s) })) }
          ]
        },
        participations: {
          titleKey: 'navAdminParticipations',
          searchFields: ['fullName', 'email', 'city', 'motivation'],
          displayName: (item) => item.fullName,
          filters: [
            {
              key: 'filter1',
              labelKey: 'fieldType',
              getOptions: () => [
                { value: 'initiative', label: t('typeInitiative') },
                { value: 'training', label: t('typeTraining') }
              ],
              predicate: (item, val) => val === 'all' || item.type === val
            },
            {
              key: 'filter2',
              labelKey: 'filterStatus',
              getOptions: () => PARTICIPATION_STATUSES.map((s) => ({ value: s, label: window.i18n.participationStatusLabel(s) })),
              predicate: (item, val) => val === 'all' || item.status === val
            }
          ],
          columns: [
            { key: 'fullName', labelKey: 'fieldFullName', sortable: true },
            { key: 'type', labelKey: 'fieldType', sortable: true, format: (v) => t(v === 'training' ? 'typeTraining' : 'typeInitiative') },
            {
              key: 'targetId',
              labelKey: 'fieldTarget',
              sortable: false,
              format: (v, row) => {
                const target = row && row.type === 'training'
                  ? store.getById('trainings', v)
                  : store.getById('initiatives', v);
                return target ? target.title : initiativeTitle(v);
              }
            },
            { key: 'city', labelKey: 'fieldCity', sortable: true, format: (v) => window.i18n.localizeCity(v) },
            { key: 'createdAt', labelKey: 'fieldDate', sortable: true, sortRaw: true, format: (v) => window.i18n.formatDate(v) },
            { key: 'status', labelKey: 'fieldStatus', sortable: true, badge: 'participation', format: (v) => window.i18n.participationStatusLabel(v) }
          ],
          fields: [
            { name: 'fullName', labelKey: 'fieldFullName', type: 'text', required: true, minLength: 3 },
            { name: 'email', labelKey: 'fieldEmail', type: 'email', required: true },
            { name: 'phone', labelKey: 'fieldPhone', type: 'phone', required: true },
            { name: 'city', labelKey: 'fieldCity', type: 'select', required: true, options: () => CITIES.map((c) => ({ value: c, label: window.i18n.localizeCity(c) })) },
            { name: 'status', labelKey: 'fieldStatus', type: 'select', required: true, options: () => PARTICIPATION_STATUSES.map((s) => ({ value: s, label: window.i18n.participationStatusLabel(s) })) }
          ]
        }
      };
    }

    getProcessedRows(entity) {
      const cfg = this.getConfigs()[entity];
      const all = window.dataStore.getAll(entity);
      const query = this.state.search.trim().toLowerCase();

      let filtered = all.filter((item) => {
        if (query) {
          const haystack = cfg.searchFields
            .map((field) => String(item[field] || '').toLowerCase())
            .join(' ');
          const formattedValues = cfg.columns
            .map((col) => (col.format ? String(col.format(item[col.key])).toLowerCase() : ''))
            .join(' ');
          if (!haystack.includes(query) && !formattedValues.includes(query)) return false;
        }
        return cfg.filters[0].predicate(item, this.state.filter1) &&
          cfg.filters[1].predicate(item, this.state.filter2);
      });

      if (this.state.sortKey) {
        const col = cfg.columns.find((c) => c.key === this.state.sortKey);
        const dir = this.state.sortDir === 'asc' ? 1 : -1;
        filtered = [...filtered].sort((a, b) => {
          const rawA = a[this.state.sortKey];
          const rawB = b[this.state.sortKey];
          if (col && col.numeric) return (Number(rawA) - Number(rawB)) * dir;
          const useFormat = col && col.format && !col.sortRaw;
          const strA = useFormat ? String(col.format(rawA)) : String(rawA || '');
          const strB = useFormat ? String(col.format(rawB)) : String(rawB || '');
          return strA.localeCompare(strB) * dir;
        });
      }

      return filtered;
    }

    render(entity, resetState = false) {
      if (resetState || this.currentEntity !== entity) {
        this.currentEntity = entity;
        this.resetViewState();
      }

      const main = document.querySelector('#main-content');
      const cfg = this.getConfigs()[entity];
      const t = window.i18n.t;
      if (!main || !cfg) return;

      main.innerHTML = '';

      const container = document.createElement('div');
      container.className = 'space-y-5';

      const header = document.createElement('div');
      header.className = 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'flex items-center gap-3';
      const titleEl = document.createElement('h2');
      titleEl.className = 'text-xl sm:text-2xl font-bold text-ink tracking-tight';
      titleEl.textContent = t(cfg.titleKey);

      const countBadge = document.createElement('span');
      countBadge.id = 'crud-total-badge';
      countBadge.className = 'px-2.5 py-0.5 text-xs font-semibold rounded-md bg-forest-tint text-forest tabular-nums';

      titleWrap.appendChild(titleEl);
      titleWrap.appendChild(countBadge);

      const actionWrap = document.createElement('div');
      actionWrap.className = 'flex items-center gap-2.5';

      const exportBtn = document.createElement('button');
      exportBtn.type = 'button';
      exportBtn.className = 'inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-ink bg-white border border-borderwarm rounded-md hover:bg-stonebg transition-colors';
      exportBtn.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"/></svg>';
      const exportText = document.createElement('span');
      exportText.textContent = t('exportCsv');
      exportBtn.appendChild(exportText);
      exportBtn.addEventListener('click', () => this.exportCsv(entity));

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-forest hover:bg-forest-light rounded-md transition-colors';
      addBtn.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>';
      const addText = document.createElement('span');
      addText.textContent = t('add');
      addBtn.appendChild(addText);
      addBtn.addEventListener('click', () => this.openFormModal(entity));

      actionWrap.appendChild(exportBtn);
      actionWrap.appendChild(addBtn);
      header.appendChild(titleWrap);
      header.appendChild(actionWrap);

      const toolbar = document.createElement('div');
      toolbar.className = 'bg-white border border-borderwarm rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end';

      const searchGroup = document.createElement('div');
      searchGroup.className = 'sm:col-span-2 lg:col-span-1';
      const searchLabel = document.createElement('label');
      searchLabel.className = 'block text-xs font-medium text-ink-muted mb-1';
      searchLabel.textContent = t('searchPlaceholder');
      const searchInput = document.createElement('input');
      searchInput.type = 'search';
      searchInput.value = this.state.search;
      searchInput.placeholder = t('searchPlaceholder');
      searchInput.className = 'w-full px-3 py-2 text-sm bg-white border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest';
      searchInput.addEventListener('input', (event) => {
        this.state.search = event.target.value;
        this.state.page = 1;
        this.renderTableArea(entity);
      });
      searchGroup.appendChild(searchLabel);
      searchGroup.appendChild(searchInput);
      toolbar.appendChild(searchGroup);

      cfg.filters.forEach((filterDef) => {
        const filterGroup = document.createElement('div');
        const label = document.createElement('label');
        label.className = 'block text-xs font-medium text-ink-muted mb-1';
        label.textContent = t(filterDef.labelKey);

        const select = document.createElement('select');
        select.className = 'w-full px-3 py-2 text-sm bg-white border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest';
        const allOpt = document.createElement('option');
        allOpt.value = 'all';
        allOpt.textContent = t('all');
        select.appendChild(allOpt);

        filterDef.getOptions().forEach((opt) => {
          const optionEl = document.createElement('option');
          optionEl.value = opt.value;
          optionEl.textContent = opt.label;
          select.appendChild(optionEl);
        });
        select.value = this.state[filterDef.key];
        select.addEventListener('change', (event) => {
          this.state[filterDef.key] = event.target.value;
          this.state.page = 1;
          this.renderTableArea(entity);
        });

        filterGroup.appendChild(label);
        filterGroup.appendChild(select);
        toolbar.appendChild(filterGroup);
      });

      const resetWrap = document.createElement('div');
      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'w-full px-3 py-2 text-xs font-semibold text-ink-muted hover:text-ink border border-borderwarm rounded-md hover:bg-stonebg transition-colors';
      clearBtn.textContent = t('clearFilters');
      clearBtn.addEventListener('click', () => {
        this.resetViewState();
        this.render(entity, true);
      });
      resetWrap.appendChild(clearBtn);
      toolbar.appendChild(resetWrap);

      const tableCard = document.createElement('div');
      tableCard.id = 'crud-table-card';
      tableCard.className = 'bg-white border border-borderwarm rounded-lg overflow-hidden';

      container.appendChild(header);
      container.appendChild(toolbar);
      container.appendChild(tableCard);
      main.appendChild(container);

      this.renderTableArea(entity);
    }

    renderTableArea(entity) {
      const cfg = this.getConfigs()[entity];
      const t = window.i18n.t;
      const tableCard = document.querySelector('#crud-table-card');
      const totalBadge = document.querySelector('#crud-total-badge');
      if (!tableCard) return;

      const rows = this.getProcessedRows(entity);
      const total = rows.length;
      if (totalBadge) totalBadge.textContent = String(total);

      const totalPages = Math.max(1, Math.ceil(total / this.state.perPage));
      if (this.state.page > totalPages) this.state.page = totalPages;

      const startIndex = (this.state.page - 1) * this.state.perPage;
      const pageRows = rows.slice(startIndex, startIndex + this.state.perPage);

      tableCard.innerHTML = '';

      if (total === 0) {
        const empty = document.createElement('div');
        empty.className = 'p-10 text-center space-y-3';
        const msg = document.createElement('p');
        msg.className = 'text-sm text-ink-muted';
        msg.textContent = t('noResults');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'px-3.5 py-2 text-xs font-semibold text-forest bg-forest-tint rounded-md hover:bg-forest/15 transition-colors';
        btn.textContent = t('clearFilters');
        btn.addEventListener('click', () => {
          this.resetViewState();
          this.render(entity, true);
        });
        empty.appendChild(msg);
        empty.appendChild(btn);
        tableCard.appendChild(empty);
        return;
      }

      const scrollWrap = document.createElement('div');
      scrollWrap.className = 'overflow-x-auto table-scroll';

      const table = document.createElement('table');
      table.className = 'w-full text-start border-collapse';

      const thead = document.createElement('thead');
      thead.className = 'bg-stonebg/70 border-b border-borderwarm';
      const headRow = document.createElement('tr');

      cfg.columns.forEach((col) => {
        const th = document.createElement('th');
        th.className = 'px-4 py-3 text-start text-[11px] font-semibold uppercase tracking-wider text-ink-muted whitespace-nowrap';
        if (col.sortable) {
          const sortBtn = document.createElement('button');
          sortBtn.type = 'button';
          sortBtn.className = 'inline-flex items-center gap-1 hover:text-ink transition-colors';
          const indicator = this.state.sortKey === col.key ? (this.state.sortDir === 'asc' ? ' ↑' : ' ↓') : '';
          sortBtn.textContent = `${t(col.labelKey)}${indicator}`;
          sortBtn.addEventListener('click', () => {
            if (this.state.sortKey === col.key) {
              this.state.sortDir = this.state.sortDir === 'asc' ? 'desc' : 'asc';
            } else {
              this.state.sortKey = col.key;
              this.state.sortDir = 'asc';
            }
            this.renderTableArea(entity);
          });
          th.appendChild(sortBtn);
        } else {
          th.textContent = t(col.labelKey);
        }
        headRow.appendChild(th);
      });

      const actionsTh = document.createElement('th');
      actionsTh.className = 'px-4 py-3 text-end text-[11px] font-semibold uppercase tracking-wider text-ink-muted whitespace-nowrap';
      actionsTh.textContent = t('actions');
      headRow.appendChild(actionsTh);
      thead.appendChild(headRow);

      const tbody = document.createElement('tbody');
      tbody.className = 'divide-y divide-borderwarm';

      pageRows.forEach((item) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-stonebg/40 transition-colors';

        cfg.columns.forEach((col) => {
          const td = document.createElement('td');
          td.className = `px-4 py-3.5 text-sm text-ink ${col.numeric ? 'tabular-nums font-medium' : ''}`;
          if (col.key === 'description') {
            td.className = 'px-4 py-3.5 text-sm text-ink-muted max-w-xs truncate';
          }
          if (col.badge) {
            td.appendChild(window.ui.createStatusBadge(item[col.key], col.badge));
          } else {
            td.textContent = col.format ? col.format(item[col.key], item) : String(item[col.key] ?? '—');
          }
          tr.appendChild(td);
        });

        const actionTd = document.createElement('td');
        actionTd.className = 'px-4 py-3.5 text-end whitespace-nowrap';
        const btnGroup = document.createElement('div');
        btnGroup.className = 'inline-flex items-center gap-1';

        const makeActionBtn = (action, label, extraClass, iconPath) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.action = action;
          btn.dataset.id = item.id;
          btn.title = label;
          btn.setAttribute('aria-label', label);
          btn.className = `p-1.5 rounded-md transition-colors ${extraClass}`;
          btn.innerHTML = `<svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">${iconPath}</svg>`;
          return btn;
        };

        if (entity === 'participations' && item.status === 'pending') {
          btnGroup.appendChild(makeActionBtn(
            'accept',
            t('acceptBtn'),
            'text-[#1E6B45] hover:bg-[#E6F4EC]',
            '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>'
          ));
          btnGroup.appendChild(makeActionBtn(
            'refuse',
            t('refuseBtn'),
            'text-terracotta hover:bg-terracotta-tint',
            '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>'
          ));
        }

        btnGroup.appendChild(makeActionBtn(
          'view',
          t('view'),
          'text-ink-muted hover:text-forest hover:bg-forest-tint',
          '<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12z"/><circle cx="12" cy="12" r="3"/>'
        ));
        btnGroup.appendChild(makeActionBtn(
          'edit',
          t('edit'),
          'text-ink-muted hover:text-forest hover:bg-forest-tint',
          '<path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487a2.1 2.1 0 112.97 2.97L7.5 19.79l-4 1 1-4 12.362-12.303z"/>'
        ));
        btnGroup.appendChild(makeActionBtn(
          'delete',
          t('delete'),
          'text-ink-muted hover:text-terracotta hover:bg-terracotta-tint',
          '<path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m-7 0V5a1 1 0 011-1h4a1 1 0 011 1v2"/>'
        ));

        actionTd.appendChild(btnGroup);
        tr.appendChild(actionTd);
        tbody.appendChild(tr);
      });

      tbody.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const { action, id } = button.dataset;
        if (action === 'accept' || action === 'refuse') {
          const nextStatus = action === 'accept' ? 'accepted' : 'refused';
          const updated = window.dataStore.update('participations', id, { status: nextStatus });
          if (updated) {
            const target = updated.type === 'training'
              ? window.dataStore.getById('trainings', updated.targetId)
              : window.dataStore.getById('initiatives', updated.targetId);
            const targetTitle = target ? target.title : '';
            window.dataStore.addNotification({
              userEmail: updated.userEmail,
              titleKey: nextStatus === 'accepted' ? 'notifAcceptedTitle' : 'notifRefusedTitle',
              message: `${targetTitle} — ${window.i18n.participationStatusLabel(nextStatus)}`,
              type: 'status_change'
            });
          }
          window.ui.showToast(t('statusUpdated'), 'success');
          this.render(entity, false);
          return;
        }
        if (action === 'view') this.openDetailsModal(entity, id);
        if (action === 'edit') this.openFormModal(entity, id);
        if (action === 'delete') this.openDeleteModal(entity, id);
      });

      table.appendChild(thead);
      table.appendChild(tbody);
      scrollWrap.appendChild(table);
      tableCard.appendChild(scrollWrap);

      const footer = document.createElement('div');
      footer.className = 'px-4 py-3 border-t border-borderwarm bg-stonebg/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3';

      const rangeText = document.createElement('p');
      rangeText.className = 'text-xs text-ink-muted tabular-nums';
      rangeText.textContent = t('showingRange', {
        start: startIndex + 1,
        end: Math.min(startIndex + this.state.perPage, total),
        total
      });

      const controls = document.createElement('div');
      controls.className = 'flex flex-wrap items-center gap-3';

      const perPageWrap = document.createElement('div');
      perPageWrap.className = 'flex items-center gap-2';
      const perPageLabel = document.createElement('span');
      perPageLabel.className = 'text-xs text-ink-muted';
      perPageLabel.textContent = t('perPage');
      const perPageSelect = document.createElement('select');
      perPageSelect.className = 'px-2 py-1 text-xs bg-white border border-borderwarm rounded-md';
      [10, 25, 50].forEach((size) => {
        const opt = document.createElement('option');
        opt.value = String(size);
        opt.textContent = String(size);
        perPageSelect.appendChild(opt);
      });
      perPageSelect.value = String(this.state.perPage);
      perPageSelect.addEventListener('change', (event) => {
        this.state.perPage = Number(event.target.value);
        this.state.page = 1;
        this.renderTableArea(entity);
      });
      perPageWrap.appendChild(perPageLabel);
      perPageWrap.appendChild(perPageSelect);

      const pageButtons = document.createElement('div');
      pageButtons.className = 'flex items-center gap-1';

      const makePageBtn = (label, targetPage, disabled = false, active = false) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = disabled;
        btn.dataset.page = String(targetPage);
        btn.textContent = label;
        btn.className = active
          ? 'px-2.5 py-1 text-xs font-semibold rounded-md bg-forest text-white'
          : 'px-2.5 py-1 text-xs font-medium rounded-md border border-borderwarm bg-white text-ink hover:bg-stonebg disabled:opacity-40';
        return btn;
      };

      pageButtons.appendChild(makePageBtn(t('prev'), this.state.page - 1, this.state.page === 1));
      for (let p = 1; p <= totalPages; p += 1) {
        pageButtons.appendChild(makePageBtn(String(p), p, false, p === this.state.page));
      }
      pageButtons.appendChild(makePageBtn(t('next'), this.state.page + 1, this.state.page === totalPages));

      pageButtons.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-page]');
        if (!btn || btn.disabled) return;
        this.state.page = Number(btn.dataset.page);
        this.renderTableArea(entity);
      });

      controls.appendChild(perPageWrap);
      controls.appendChild(pageButtons);
      footer.appendChild(rangeText);
      footer.appendChild(controls);
      tableCard.appendChild(footer);
    }

    openDetailsModal(entity, id) {
      const item = window.dataStore.getById(entity, id);
      const cfg = this.getConfigs()[entity];
      const t = window.i18n.t;
      if (!item || !cfg) return;

      const wrapper = document.createElement('div');
      wrapper.className = 'space-y-5';

      const grid = document.createElement('dl');
      grid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-4';

      cfg.columns.forEach((col) => {
        const block = document.createElement('div');
        block.className = col.key === 'description' ? 'sm:col-span-2 bg-stonebg/70 p-3 rounded-md' : 'bg-stonebg/70 p-3 rounded-md';
        const dt = document.createElement('dt');
        dt.className = 'text-[11px] font-semibold uppercase tracking-wider text-ink-muted';
        dt.textContent = t(col.labelKey);
        const dd = document.createElement('dd');
        dd.className = 'mt-1 text-sm font-medium text-ink';
        if (col.badge) {
          dd.appendChild(window.ui.createStatusBadge(item[col.key], col.badge));
        } else {
          dd.textContent = col.format ? col.format(item[col.key]) : String(item[col.key] ?? '—');
        }
        block.appendChild(dt);
        block.appendChild(dd);
        grid.appendChild(block);
      });

      if (entity === 'initiatives') {
        const descBlock = document.createElement('div');
        descBlock.className = 'sm:col-span-2 bg-stonebg/70 p-3 rounded-md';
        const dt = document.createElement('dt');
        dt.className = 'text-[11px] font-semibold uppercase tracking-wider text-ink-muted';
        dt.textContent = t('fieldDescription');
        const dd = document.createElement('dd');
        dd.className = 'mt-1 text-sm text-ink leading-relaxed';
        dd.textContent = item.description || '—';
        descBlock.appendChild(dt);
        descBlock.appendChild(dd);
        grid.appendChild(descBlock);
      }

      wrapper.appendChild(grid);

      if (cfg.linkedBy) {
        const linkedSection = document.createElement('div');
        linkedSection.className = 'pt-4 border-t border-borderwarm';
        const heading = document.createElement('h4');
        heading.className = 'text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2.5';
        heading.textContent = t('linkedInitiativesTitle');
        linkedSection.appendChild(heading);

        const linkedItems = window.dataStore
          .getAll('initiatives')
          .filter((ini) => ini[cfg.linkedBy] === item.id);

        if (linkedItems.length === 0) {
          const empty = document.createElement('p');
          empty.className = 'text-xs text-ink-muted';
          empty.textContent = t('noLinkedInitiatives');
          linkedSection.appendChild(empty);
        } else {
          const list = document.createElement('ul');
          list.className = 'space-y-1.5';
          linkedItems.forEach((ini) => {
            const li = document.createElement('li');
            li.className = 'flex items-center justify-between text-xs px-3 py-2 rounded-md border border-borderwarm';
            const nameSpan = document.createElement('span');
            nameSpan.className = 'font-medium text-ink';
            nameSpan.textContent = `${ini.title} · ${window.i18n.localizeCity(ini.city)}`;
            li.appendChild(nameSpan);
            li.appendChild(window.ui.createStatusBadge(ini.status, 'initiative'));
            list.appendChild(li);
          });
          linkedSection.appendChild(list);
        }
        wrapper.appendChild(linkedSection);
      }

      const closeWrap = document.createElement('div');
      closeWrap.className = 'flex justify-end pt-2';
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'px-4 py-2 text-xs font-semibold text-ink border border-borderwarm rounded-md hover:bg-stonebg';
      closeBtn.textContent = t('close');
      closeBtn.addEventListener('click', window.ui.closeModal);
      closeWrap.appendChild(closeBtn);
      wrapper.appendChild(closeWrap);

      window.ui.openModal(t('modalViewTitle', { entity: t(cfg.titleKey) }), wrapper, 'max-w-xl');
    }

    openFormModal(entity, id = null) {
      const cfg = this.getConfigs()[entity];
      const t = window.i18n.t;
      const existing = id ? window.dataStore.getById(entity, id) : null;
      const isEdit = Boolean(existing);

      const form = document.createElement('form');
      form.className = 'space-y-4';
      form.noValidate = true;

      const inputs = {};
      const errorEls = {};

      cfg.fields.forEach((field) => {
        const group = document.createElement('div');

        const label = document.createElement('label');
        label.className = 'block text-xs font-semibold text-ink mb-1.5';
        label.textContent = field.required ? `${t(field.labelKey)} ${t('requiredMark')}` : t(field.labelKey);

        let control;
        if (field.type === 'textarea') {
          control = document.createElement('textarea');
          control.rows = 3;
        } else if (field.type === 'select') {
          control = document.createElement('select');
          field.options().forEach((opt) => {
            const optEl = document.createElement('option');
            optEl.value = opt.value;
            optEl.textContent = opt.label;
            control.appendChild(optEl);
          });
        } else {
          control = document.createElement('input');
          control.type = field.type;
          if (field.type === 'number') {
            control.min = '1';
            control.step = 'any';
          }
        }

        control.name = field.name;
        control.className = 'w-full px-3 py-2 text-sm bg-white border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest';

        if (isEdit) {
          control.value = existing[field.name] ?? '';
        } else if (field.type === 'date') {
          control.value = new Date().toISOString().slice(0, 10);
        }

        const errEl = document.createElement('p');
        errEl.className = 'hidden mt-1 text-xs text-red-700';

        control.addEventListener('input', () => {
          errEl.classList.add('hidden');
          control.classList.remove('border-red-500');
        });

        inputs[field.name] = control;
        errorEls[field.name] = errEl;

        group.appendChild(label);
        group.appendChild(control);
        group.appendChild(errEl);
        form.appendChild(group);
      });

      const footer = document.createElement('div');
      footer.className = 'flex items-center justify-end gap-2.5 pt-3 border-t border-borderwarm';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'px-4 py-2 text-xs font-semibold text-ink border border-borderwarm rounded-md hover:bg-stonebg';
      cancelBtn.textContent = t('cancel');
      cancelBtn.addEventListener('click', window.ui.closeModal);

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'px-4 py-2 text-xs font-semibold text-white bg-forest hover:bg-forest-light rounded-md transition-colors';
      submitBtn.textContent = t('save');

      footer.appendChild(cancelBtn);
      footer.appendChild(submitBtn);
      form.appendChild(footer);

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        let valid = true;
        const payload = {};

        cfg.fields.forEach((field) => {
          const rawVal = inputs[field.name].value;
          const val = field.type === 'number' ? Number(rawVal) : rawVal.trim();
          let errMsg = '';

          if (field.required && (rawVal.trim() === '' || (field.type === 'number' && Number.isNaN(val)))) {
            errMsg = t('errRequired');
          } else if (field.minLength && String(val).length < field.minLength) {
            errMsg = t('errMinLength', { min: field.minLength });
          } else if (field.validator) {
            errMsg = field.validator(rawVal);
          }

          if (errMsg) {
            valid = false;
            errorEls[field.name].textContent = errMsg;
            errorEls[field.name].classList.remove('hidden');
            inputs[field.name].classList.add('border-red-500');
          } else {
            payload[field.name] = val;
          }
        });

        if (!valid) return;

        if (isEdit) {
          window.dataStore.update(entity, id, payload);
          window.ui.showToast(t('msgUpdated'), 'success');
        } else {
          window.dataStore.create(entity, payload);
          window.ui.showToast(t('msgCreated'), 'success');
        }
        window.ui.closeModal();
        this.renderTableArea(entity);
      });

      const titleKey = isEdit ? 'modalEditTitle' : 'modalCreateTitle';
      window.ui.openModal(t(titleKey, { entity: t(cfg.titleKey) }), form, 'max-w-lg');
    }

    openDeleteModal(entity, id) {
      const cfg = this.getConfigs()[entity];
      const item = window.dataStore.getById(entity, id);
      const t = window.i18n.t;
      if (!cfg || !item) return;

      window.ui.openConfirmModal({
        title: t('modalDeleteTitle'),
        message: t('modalDeleteMsg', { name: cfg.displayName(item) }),
        confirmLabel: t('delete'),
        confirmVariant: 'danger',
        onConfirm: () => {
          const result = window.dataStore.remove(entity, id);
          if (!result.ok) {
            window.ui.showToast(t(result.key, { count: result.count }), 'error');
            return;
          }
          window.ui.showToast(t('msgDeleted'), 'success');
          this.renderTableArea(entity);
        }
      });
    }

    exportCsv(entity) {
      const cfg = this.getConfigs()[entity];
      const rows = this.getProcessedRows(entity);
      const t = window.i18n.t;

      const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
      const headers = cfg.columns.map((col) => escapeCell(t(col.labelKey))).join(',');
      const bodyLines = rows.map((item) =>
        cfg.columns
          .map((col) => {
            const raw = item[col.key];
            const val = col.format ? col.format(raw) : raw;
            return escapeCell(val);
          })
          .join(',')
      );

      const csvContent = `\uFEFF${[headers, ...bodyLines].join('\r\n')}`;
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `moubadara-${entity}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      window.ui.showToast(t('msgExported'), 'success');
    }
  }

  window.crudManager = new CrudManager();
})();
