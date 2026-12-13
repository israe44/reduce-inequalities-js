import { dataService } from '../services/dataService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { escapeHtml, formatDate, getFallbackImage } from '../utils/helpers.js';
import { renderCategoryBadge, renderStatusBadge } from '../components/badges.js';
import { refreshIcons } from '../components/icons.js';

export function renderHomePage(container, { navigate }) {
  const initiatives = dataService.getAll('initiatives');
  const volunteers = dataService.getAll('volunteers');
  const categories = dataService.getAll('categories');
  const posts = dataService.getCommunityPosts().slice(0, 2);
  const locale = getLocaleCode(getLanguage());

  const activeCount = initiatives.filter((item) => item.status === 'active').length;
  const uniqueCities = new Set(initiatives.map((item) => item.city).filter(Boolean)).size;
  const featured = initiatives.filter((item) => item.status !== 'completed').slice(0, 3);

  container.innerHTML = `
    <div class="space-y-8 fade-in">
      <section class="card-surface overflow-hidden">
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <div class="p-6 sm:p-8 lg:col-span-7 flex flex-col justify-center space-y-5">
            <span class="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-brand-green dark:bg-emerald-950 dark:text-emerald-400">
              <i data-lucide="sparkles" class="h-3.5 w-3.5"></i>
              <span>${escapeHtml(t('app.tagline'))}</span>
            </span>
            <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              ${escapeHtml(t('home.welcomeTitle'))}
            </h1>
            <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl">
              ${escapeHtml(t('home.welcomeSubtitle'))}
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" data-nav-route="explore" class="btn-primary">
                <i data-lucide="compass" class="h-4 w-4"></i>
                <span>${escapeHtml(t('home.exploreCta'))}</span>
              </button>
              <button type="button" data-nav-route="nearby" class="btn-outline">
                <i data-lucide="map-pin" class="h-4 w-4 text-brand-purple"></i>
                <span>${escapeHtml(t('home.nearbyCta'))}</span>
              </button>
            </div>
            <div class="grid grid-cols-3 gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div>
                <p class="text-xl font-extrabold text-slate-900 dark:text-white">${activeCount}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(t('home.activeProjectsCount'))}</p>
              </div>
              <div>
                <p class="text-xl font-extrabold text-brand-green dark:text-emerald-400">${volunteers.length}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(t('home.volunteersEngaged'))}</p>
              </div>
              <div>
                <p class="text-xl font-extrabold text-brand-purple dark:text-violet-400">${uniqueCities}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(t('home.citiesCovered'))}</p>
              </div>
            </div>
          </div>
          <div class="lg:col-span-5 h-56 lg:h-auto bg-slate-100 dark:bg-slate-800">
            <img src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80" alt="Finderr" class="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">${escapeHtml(t('home.categoriesTitle'))}</h2>
          <button type="button" data-nav-route="explore" class="text-xs font-semibold text-brand-green hover:underline">${escapeHtml(t('home.viewAll'))}</button>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          ${categories
            .map((cat) => {
              const count = dataService.getInitiativeCountByCategory(cat.id);
              return `
                <button type="button" data-category-jump="${escapeHtml(cat.id)}" class="card-surface p-4 text-start transition-all hover:border-brand-green hover:shadow-md">
                  <span class="mb-2.5 inline-block h-3 w-3 rounded-full" style="background-color: ${escapeHtml(cat.color)}"></span>
                  <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">${escapeHtml(cat.name)}</p>
                  <p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">${count} ${escapeHtml(t('nav.initiativesManage').toLowerCase())}</p>
                </button>
              `;
            })
            .join('')}
        </div>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">${escapeHtml(t('home.featuredTitle'))}</h2>
          <button type="button" data-nav-route="explore" class="text-xs font-semibold text-brand-green hover:underline">${escapeHtml(t('home.viewAll'))}</button>
        </div>
        <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          ${featured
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
                      <h3 class="text-base font-bold text-slate-900 dark:text-white line-clamp-2">${escapeHtml(item.title)}</h3>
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
                          <span class="text-brand-green font-semibold">${progress}%</span>
                        </div>
                        <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div class="h-full rounded-full bg-brand-green" style="width: ${progress}%"></div>
                        </div>
                      </div>
                      <button type="button" data-open-initiative="${escapeHtml(item.id)}" class="btn-outline w-full">
                        ${escapeHtml(t('common.details'))}
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">${escapeHtml(t('home.recentCommunity'))}</h2>
          <button type="button" data-nav-route="community" class="text-xs font-semibold text-brand-purple hover:underline">${escapeHtml(t('home.viewAll'))}</button>
        </div>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          ${posts
            .map((post) => `
              <div class="card-surface p-5 space-y-2">
                <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span class="font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(post.author)}</span>
                  <span>${escapeHtml(post.city)} · ${escapeHtml(formatDate(post.date, locale))}</span>
                </div>
                <h3 class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(post.title)}</h3>
                <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">${escapeHtml(post.content)}</p>
              </div>
            `)
            .join('')}
        </div>
      </section>
    </div>
  `;

  refreshIcons(container);

  container.addEventListener('click', (event) => {
    const detailBtn = event.target.closest('[data-open-initiative]');
    if (detailBtn) {
      navigate('initiative-details', { id: detailBtn.dataset.openInitiative });
      return;
    }

    const catBtn = event.target.closest('[data-category-jump]');
    if (catBtn) {
      navigate('explore', { categoryId: catBtn.dataset.categoryJump });
    }
  });
}
