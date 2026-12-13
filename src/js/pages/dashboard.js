import { Chart, registerables } from 'chart.js';
import { dataService } from '../services/dataService.js';
import { t, getLocaleCode, getLanguage } from '../i18n/language.js';
import { escapeHtml } from '../utils/helpers.js';
import { refreshIcons } from '../components/icons.js';

Chart.register(...registerables);

let chartInstances = [];

export function destroyDashboardCharts() {
  chartInstances.forEach((instance) => {
    if (instance && typeof instance.destroy === 'function') {
      instance.destroy();
    }
  });
  chartInstances = [];
}

function isWithinPeriod(dateString, period) {
  if (!dateString) {
    return false;
  }
  const target = new Date(dateString);
  if (Number.isNaN(target.getTime())) {
    return true;
  }
  const now = new Date('2026-12-13T23:59:59');
  const diffDays = (now.getTime() - target.getTime()) / (1000 * 60 * 60 * 24);

  if (period === 'daily') {
    return diffDays <= 1 && diffDays >= -1;
  }
  if (period === 'weekly') {
    return diffDays <= 7;
  }
  if (period === 'monthly') {
    return diffDays <= 30;
  }
  return target.getFullYear() === now.getFullYear();
}

export function renderDashboardPage(container) {
  destroyDashboardCharts();

  const categories = dataService.getAll('categories');
  const state = {
    period: 'yearly',
    categoryId: 'all'
  };

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(t('dashboard.title'))}</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(t('dashboard.subtitle'))}</p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900" data-period-tabs>
            ${[
              { id: 'daily', label: t('dashboard.periodDaily') },
              { id: 'weekly', label: t('dashboard.periodWeekly') },
              { id: 'monthly', label: t('dashboard.periodMonthly') },
              { id: 'yearly', label: t('dashboard.periodYearly') }
            ]
              .map(
                (tab) => `
              <button type="button" data-period="${tab.id}" class="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${state.period === tab.id ? 'bg-brand-green text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}">
                ${escapeHtml(tab.label)}
              </button>
            `
              )
              .join('')}
          </div>

          <select data-dashboard-category class="input-field w-48">
            <option value="all">${escapeHtml(t('common.allCategories'))}</option>
            ${categories.map((cat) => `<option value="${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div id="dashboard-kpis" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"></div>

      <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div class="card-surface p-5 space-y-3">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(t('dashboard.chartByCategory'))}</h2>
          <div class="h-64"><canvas id="chart-category-pie"></canvas></div>
        </div>
        <div class="card-surface p-5 space-y-3">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(t('dashboard.chartByStatus'))}</h2>
          <div class="h-64"><canvas id="chart-status-donut"></canvas></div>
        </div>
        <div class="card-surface p-5 space-y-3">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(t('dashboard.chartByMonth'))}</h2>
          <div class="h-64"><canvas id="chart-initiatives-bar"></canvas></div>
        </div>
        <div class="card-surface p-5 space-y-3">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(t('dashboard.chartVolunteersOverTime'))}</h2>
          <div class="h-64"><canvas id="chart-volunteers-line"></canvas></div>
        </div>
        <div class="card-surface p-5 space-y-3 lg:col-span-2">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(t('dashboard.chartParticipationTrend'))}</h2>
          <div class="h-72"><canvas id="chart-participation-area"></canvas></div>
        </div>
      </div>
    </div>
  `;

  refreshIcons(container);

  const kpiContainer = container.querySelector('#dashboard-kpis');

  const updateDashboard = () => {
    destroyDashboardCharts();

    const allInitiatives = dataService.getAll('initiatives');
    const allApplications = dataService.getAll('applications');
    const allVolunteers = dataService.getAll('volunteers');
    const allOpportunities = dataService.getAll('opportunities');

    const filteredInitiatives = allInitiatives.filter(
      (item) =>
        (state.categoryId === 'all' || item.categoryId === state.categoryId) &&
        isWithinPeriod(item.createdAt, state.period)
    );

    const matchingInitiativeIds = new Set(filteredInitiatives.map((item) => item.id));

    const filteredApplications = allApplications.filter(
      (app) =>
        isWithinPeriod(app.applicationDate, state.period) &&
        (state.categoryId === 'all' || matchingInitiativeIds.has(app.initiativeId))
    );

    const filteredVolunteers = allVolunteers.filter((vol) => isWithinPeriod(vol.joinedAt, state.period));

    const filteredOpportunities = allOpportunities.filter(
      (opp) => state.categoryId === 'all' || opp.categoryId === state.categoryId
    );

    const activeInitiativesCount = filteredInitiatives.filter((item) => item.status === 'active').length;
    const pendingAppsCount = filteredApplications.filter((app) => app.status === 'pending').length;
    const acceptedAppsCount = filteredApplications.filter((app) => app.status === 'accepted').length;

    const kpis = [
      {
        label: t('dashboard.kpiTotalInitiatives'),
        value: filteredInitiatives.length,
        icon: 'sprout',
        tone: 'bg-emerald-50 text-brand-green dark:bg-emerald-950 dark:text-emerald-400'
      },
      {
        label: t('dashboard.kpiActiveInitiatives'),
        value: activeInitiativesCount,
        icon: 'activity',
        tone: 'bg-emerald-50 text-brand-green dark:bg-emerald-950 dark:text-emerald-400'
      },
      {
        label: t('dashboard.kpiTotalVolunteers'),
        value: filteredVolunteers.length,
        icon: 'users',
        tone: 'bg-violet-50 text-brand-purple dark:bg-violet-950 dark:text-violet-400'
      },
      {
        label: t('dashboard.kpiPendingApps'),
        value: pendingAppsCount,
        icon: 'clock',
        tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
      },
      {
        label: t('dashboard.kpiAcceptedApps'),
        value: acceptedAppsCount,
        icon: 'check-circle-2',
        tone: 'bg-emerald-50 text-brand-green dark:bg-emerald-950 dark:text-emerald-400'
      },
      {
        label: t('dashboard.kpiTotalOpportunities'),
        value: filteredOpportunities.length,
        icon: 'briefcase',
        tone: 'bg-violet-50 text-brand-purple dark:bg-violet-950 dark:text-violet-400'
      }
    ];

    kpiContainer.innerHTML = kpis
      .map(
        (kpi) => `
        <div class="card-surface p-5 flex items-center justify-between gap-4">
          <div>
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400">${escapeHtml(kpi.label)}</p>
            <p class="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">${kpi.value}</p>
          </div>
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${kpi.tone}">
            <i data-lucide="${kpi.icon}" class="h-5 w-5"></i>
          </span>
        </div>
      `
      )
      .join('');

    refreshIcons(kpiContainer);

    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#CBD5E1' : '#475569';
    const gridColor = isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.8)';
    const locale = getLocaleCode(getLanguage());

    const catCounts = categories.map((cat) => ({
      name: cat.name,
      color: cat.color,
      count: filteredInitiatives.filter((item) => item.categoryId === cat.id).length
    }));

    chartInstances.push(
      new Chart(container.querySelector('#chart-category-pie'), {
        type: 'pie',
        data: {
          labels: catCounts.map((c) => c.name),
          datasets: [
            {
              data: catCounts.map((c) => c.count),
              backgroundColor: catCounts.map((c) => c.color),
              borderWidth: 2,
              borderColor: isDark ? '#0F172A' : '#FFFFFF'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12 } }
          }
        }
      })
    );

    const statusCounts = ['pending', 'accepted', 'rejected'].map((st) =>
      filteredApplications.filter((app) => app.status === st).length
    );

    chartInstances.push(
      new Chart(container.querySelector('#chart-status-donut'), {
        type: 'doughnut',
        data: {
          labels: [t('status.pending'), t('status.accepted'), t('status.rejected')],
          datasets: [
            {
              data: statusCounts,
              backgroundColor: ['#F59E0B', '#16A34A', '#E11D48'],
              borderWidth: 2,
              borderColor: isDark ? '#0F172A' : '#FFFFFF'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12 } }
          }
        }
      })
    );

    const monthKeys = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
    const monthLabels = monthKeys.map((key) => {
      const date = new Date(`${key}-01`);
      return date.toLocaleDateString(locale, { month: 'short' });
    });

    const initiativesByMonth = monthKeys.map((month) =>
      filteredInitiatives.filter((item) => item.createdAt.startsWith(month)).length
    );

    chartInstances.push(
      new Chart(container.querySelector('#chart-initiatives-bar'), {
        type: 'bar',
        data: {
          labels: monthLabels,
          datasets: [
            {
              label: t('dashboard.initiativesLabel'),
              data: initiativesByMonth,
              backgroundColor: '#16A34A',
              borderRadius: 8
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: textColor }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } }
          }
        }
      })
    );

    const volunteersByMonth = monthKeys.map((month) =>
      filteredVolunteers.filter((vol) => vol.joinedAt.startsWith(month)).length
    );

    chartInstances.push(
      new Chart(container.querySelector('#chart-volunteers-line'), {
        type: 'line',
        data: {
          labels: monthLabels,
          datasets: [
            {
              label: t('dashboard.volunteersLabel'),
              data: volunteersByMonth,
              borderColor: '#7C3AED',
              backgroundColor: '#7C3AED',
              tension: 0.35,
              pointRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: textColor }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } }
          }
        }
      })
    );

    const participationByMonth = monthKeys.map((month) =>
      filteredInitiatives
        .filter((item) => item.createdAt.startsWith(month))
        .reduce((total, item) => total + item.currentVolunteers, 0)
    );

    chartInstances.push(
      new Chart(container.querySelector('#chart-participation-area'), {
        type: 'line',
        data: {
          labels: monthLabels,
          datasets: [
            {
              label: t('dashboard.participantsLabel'),
              data: participationByMonth,
              borderColor: '#16A34A',
              backgroundColor: 'rgba(22, 163, 74, 0.16)',
              fill: true,
              tension: 0.4,
              pointRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: textColor } }
          },
          scales: {
            x: { ticks: { color: textColor }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor } }
          }
        }
      })
    );
  };

  updateDashboard();

  container.querySelector('[data-period-tabs]').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-period]');
    if (!btn) {
      return;
    }
    state.period = btn.dataset.period;
    container.querySelectorAll('[data-period]').forEach((tab) => {
      const active = tab.dataset.period === state.period;
      tab.className = `rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'bg-brand-green text-white'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
      }`;
    });
    updateDashboard();
  });

  container.querySelector('[data-dashboard-category]').addEventListener('change', (event) => {
    state.categoryId = event.target.value;
    updateDashboard();
  });
}
