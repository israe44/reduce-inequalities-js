import { dataService } from '../services/dataService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { escapeHtml, formatDate } from '../utils/helpers.js';
import { renderCategoryBadge } from '../components/badges.js';
import { refreshIcons } from '../components/icons.js';

export function renderCommunityPage(container) {
  const posts = dataService.getCommunityPosts();
  const volunteers = dataService.getAll('volunteers').filter((vol) => vol.status === 'active').slice(0, 6);
  const locale = getLocaleCode(getLanguage());

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(t('community.title'))}</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('community.subtitle'))}</p>
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div class="lg:col-span-8 space-y-4" id="community-feed">
          ${posts
            .map((post) => {
              const category = dataService.getCategoryById(post.categoryId);
              return `
                <article class="card-surface p-6 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-3">
                      <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-sm font-bold text-brand-green dark:bg-emerald-950 dark:text-emerald-400">
                        ${escapeHtml(post.author.slice(0, 2).toUpperCase())}
                      </span>
                      <div>
                        <p class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(post.author)}</p>
                        <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(post.role)} · ${escapeHtml(post.city)} · ${escapeHtml(formatDate(post.date, locale))}</p>
                      </div>
                    </div>
                    ${renderCategoryBadge(category)}
                  </div>
                  <h2 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(post.title)}</h2>
                  <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-300">${escapeHtml(post.content)}</p>
                  <div class="pt-2">
                    <button type="button" data-like-post="${escapeHtml(post.id)}" class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-brand-purple hover:text-brand-purple dark:border-slate-700 dark:text-slate-300">
                      <i data-lucide="heart" class="h-3.5 w-3.5 text-rose-500"></i>
                      <span>${escapeHtml(t('community.like'))} (<span data-like-count="${escapeHtml(post.id)}">${post.likes}</span>)</span>
                    </button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>

        <aside class="lg:col-span-4 space-y-4">
          <div class="card-surface p-5 space-y-4">
            <h2 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(t('community.spotlightTitle'))}</h2>
            <div class="space-y-3">
              ${volunteers
                .map(
                  (vol) => `
                  <div class="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                    <div class="min-w-0">
                      <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">${escapeHtml(vol.fullName)}</p>
                      <p class="text-xs text-slate-500 dark:text-slate-400 truncate">${escapeHtml(vol.city)} · ${escapeHtml(vol.skills.slice(0, 2).join(', '))}</p>
                    </div>
                    <span class="badge-pill bg-violet-100 text-brand-purple dark:bg-violet-950 dark:text-violet-300">${escapeHtml(t(`availability.${vol.availability}`))}</span>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  refreshIcons(container);

  container.querySelector('#community-feed').addEventListener('click', (event) => {
    const likeBtn = event.target.closest('[data-like-post]');
    if (!likeBtn) {
      return;
    }
    const updated = dataService.likeCommunityPost(likeBtn.dataset.likePost);
    if (updated) {
      const countEl = container.querySelector(`[data-like-count="${updated.id}"]`);
      if (countEl) {
        countEl.textContent = String(updated.likes);
      }
    }
  });
}
