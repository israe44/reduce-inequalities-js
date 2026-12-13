import { dataService } from '../services/dataService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { debounce, escapeHtml, formatDate, getFallbackImage } from '../utils/helpers.js';
import { renderCategoryBadge, renderStatusBadge } from '../components/badges.js';
import { refreshIcons } from '../components/icons.js';

export function renderExplorePage(container, { navigate, params = {} }) {
  const categories = dataService.getAll('categories');
  const locale = getLocaleCode(getLanguage());

  const state = {
    search: '',
    categoryId: params.categoryId || 'all',
    status: 'all',
    sortBy: 'newest'
  };

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(t('initiatives.exploreTitle'))}</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('initiatives.exploreSubtitle'))}</p>
        </div>
      </div>

      <div class="card-surface p-4">
        <div class="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div class="relative md:col-span-2">
            <i data-lucide="search" class="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400"></i>
            <input type="search" data-explore-search class="input-field ps-9" placeholder="${escapeHtml(t('common.search'))}" />
          </div>
          <select data-explore-category class="input-field">
            <option value="all">${escapeHtml(t('common.allCategories'))}</option>
            ${categories.map((cat) => `<option value="${escapeHtml(cat.id)}" ${state.categoryId === cat.id ? 'selected' : ''}>${escapeHtml(cat.name)}</option>`).join('')}
          </select>
          <select data-explore-status class="input-field">
            <option value="all">${escapeHtml(t('common.allStatuses'))}</option>
            <option value="active">${escapeHtml(t('status.active'))}</option>
            <option value="upcoming">${escapeHtml(t('status.upcoming'))}</option>
            <option value="completed">${escapeHtml(t('status.completed'))}</option>
          </select>
        </div>
      </div>

      <div id="explore-grid" class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"></div>
    </div>
  `;

  refreshIcons(container);

  const grid = container.querySelector('#explore-grid');

  const renderGrid = () => {
    const query = state.search.trim().toLowerCase();
    const filtered = dataService
      .getAll('initiatives')
      .filter((item) => {
        const matchesSearch =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.city.toLowerCase().includes(query) ||
          item.organizer.toLowerCase().includes(query);
        const matchesCategory = state.categoryId === 'all' || item.categoryId === state.categoryId;
        const matchesStatus = state.status === 'all' || item.status === state.status;
        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="card-surface col-span-full flex flex-col items-center justify-center p-12 text-center">
          <i data-lucide="search-x" class="mb-3 h-10 w-10 text-slate-400"></i>
          <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(t('common.noResults'))}</p>
          <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${escapeHtml(t('common.noResultsHint'))}</p>
        </div>
      `;
      refreshIcons(grid);
      return;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const category = dataService.getCategoryById(item.categoryId);
        const progress = item.getProgressPercentage();
        return `
          <article class="card-surface flex flex-col overflow-hidden transition-shadow hover:shadow-md">
            <div class="relative h-44 bg-slate-100 dark:bg-slate-800">
              <img src="${escapeHtml(item.image || getFallbackImage())}" alt="${escapeHtml(item.title)}" class="h-full w-full object-cover" onerror="this.src='${getFallbackImage()}'" />
              <div class="absolute top-3 start-3">${renderStatusBadge(item.status)}</div>
            </div>
            <div class="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div class="space-y-2">
                ${renderCategoryBadge(category)}
                <h2 class="text-base font-bold text-slate-900 dark:text-white line-clamp-2">${escapeHtml(item.title)}</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">${escapeHtml(item.description)}</p>
              </div>
              <div class="space-y-3">
                <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span class="inline-flex items-center gap-1"><i data-lucide="map-pin" class="h-3.5 w-3.5"></i>${escapeHtml(item.city)}</span>
                  <span>${escapeHtml(formatDate(item.startDate, locale))}</span>
                </div>
                <div class="space-y-1">
                  <div class="flex justify-between text-xs font-medium">
                    <span class="text-slate-600 dark:text-slate-300">${item.currentVolunteers}/${item.volunteersNeeded} ${escapeHtml(t('initiatives.volunteersProgress'))}</span>
                    <span class="font-semibold text-brand-green">${progress}%</span>
                  </div>
                  <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div class="h-full rounded-full bg-brand-green" style="width: ${progress}%"></div>
                  </div>
                </div>
                <button type="button" data-view-id="${escapeHtml(item.id)}" class="btn-primary w-full">
                  ${escapeHtml(t('common.details'))}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    refreshIcons(grid);
  };

  renderGrid();

  const searchInput = container.querySelector('[data-explore-search]');
  searchInput.addEventListener(
    'input',
    debounce((event) => {
      state.search = event.target.value;
      renderGrid();
    }, 200)
  );

  container.querySelector('[data-explore-category]').addEventListener('change', (event) => {
    state.categoryId = event.target.value;
    renderGrid();
  });

  container.querySelector('[data-explore-status]').addEventListener('change', (event) => {
    state.status = event.target.value;
    renderGrid();
  });

  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-view-id]');
    if (btn) {
      navigate('initiative-details', { id: btn.dataset.viewId });
    }
  });
}
