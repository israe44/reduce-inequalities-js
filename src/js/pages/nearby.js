import { dataService } from '../services/dataService.js';
import { authService } from '../services/authService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { escapeHtml, formatDate, getFallbackImage } from '../utils/helpers.js';
import { renderCategoryBadge, renderStatusBadge } from '../components/badges.js';
import { refreshIcons } from '../components/icons.js';

export function renderNearbyPage(container, { navigate }) {
  const initiatives = dataService.getAll('initiatives');
  const cities = Array.from(new Set(initiatives.map((item) => item.city).filter(Boolean))).sort();
  const user = authService.getCurrentUser();
  const locale = getLocaleCode(getLanguage());

  let selectedCity = cities.includes(user?.city) ? user.city : cities[0] || 'all';

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(t('initiatives.nearbyTitle'))}</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('initiatives.nearbySubtitle'))}</p>
        </div>
        <div class="flex items-center gap-2">
          <i data-lucide="map-pin" class="h-4 w-4 text-brand-purple"></i>
          <select data-city-select class="input-field w-48">
            <option value="all">${escapeHtml(t('common.allCities'))}</option>
            ${cities.map((city) => `<option value="${escapeHtml(city)}" ${selectedCity === city ? 'selected' : ''}>${escapeHtml(city)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="flex flex-wrap gap-2" data-city-pills>
        <button type="button" data-city-pill="all" class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${selectedCity === 'all' ? 'bg-brand-purple text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}">
          ${escapeHtml(t('common.allCities'))}
        </button>
        ${cities
          .map(
            (city) => `
          <button type="button" data-city-pill="${escapeHtml(city)}" class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${selectedCity === city ? 'bg-brand-purple text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}">
            ${escapeHtml(city)}
          </button>
        `
          )
          .join('')}
      </div>

      <div id="nearby-list" class="grid grid-cols-1 gap-5 md:grid-cols-2"></div>
    </div>
  `;

  refreshIcons(container);

  const listEl = container.querySelector('#nearby-list');
  const selectEl = container.querySelector('[data-city-select]');

  const renderList = () => {
    const filtered = initiatives.filter((item) => selectedCity === 'all' || item.city === selectedCity);

    container.querySelectorAll('[data-city-pill]').forEach((btn) => {
      const active = btn.dataset.cityPill === selectedCity;
      btn.className = `rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'bg-brand-purple text-white'
          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
      }`;
    });
    selectEl.value = selectedCity;

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="card-surface col-span-full p-12 text-center">
          <p class="text-sm font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(t('common.noResults'))}</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const category = dataService.getCategoryById(item.categoryId);
        return `
          <article class="card-surface flex flex-col sm:flex-row overflow-hidden">
            <div class="h-44 sm:h-auto sm:w-44 shrink-0 bg-slate-100 dark:bg-slate-800">
              <img src="${escapeHtml(item.image || getFallbackImage())}" alt="${escapeHtml(item.title)}" class="h-full w-full object-cover" onerror="this.src='${getFallbackImage()}'" />
            </div>
            <div class="flex flex-1 flex-col justify-between p-5 space-y-3">
              <div class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  ${renderCategoryBadge(category)}
                  ${renderStatusBadge(item.status)}
                </div>
                <h2 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(item.title)}</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">${escapeHtml(item.description)}</p>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div class="text-xs text-slate-500 dark:text-slate-400">
                  <span class="inline-flex items-center gap-1 font-medium text-brand-purple dark:text-violet-400">
                    <i data-lucide="navigation" class="h-3.5 w-3.5"></i>
                    ${escapeHtml(item.location)}
                  </span>
                  <span class="block mt-0.5">${escapeHtml(formatDate(item.startDate, locale))}</span>
                </div>
                <button type="button" data-nearby-open="${escapeHtml(item.id)}" class="btn-primary py-2 text-xs">
                  ${escapeHtml(t('common.details'))}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    refreshIcons(listEl);
  };

  renderList();

  selectEl.addEventListener('change', (event) => {
    selectedCity = event.target.value;
    renderList();
  });

  container.querySelector('[data-city-pills]').addEventListener('click', (event) => {
    const pill = event.target.closest('[data-city-pill]');
    if (pill) {
      selectedCity = pill.dataset.cityPill;
      renderList();
    }
  });

  listEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-nearby-open]');
    if (btn) {
      navigate('initiative-details', { id: btn.dataset.nearbyOpen });
    }
  });
}
