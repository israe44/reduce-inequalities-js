(function () {
  const { CITIES, INITIATIVE_STATUSES, CHART_COLORS } = window.MOUBADARA_CONFIG;

  class DashboardManager {
    constructor() {
      this.period = 'year';
      this.categoryId = 'all';
      this.charts = [];
    }

    destroyCharts() {
      this.charts.forEach((chart) => {
        if (chart && typeof chart.destroy === 'function') chart.destroy();
      });
      this.charts = [];
    }

    isInPeriod(dateStr = '') {
      if (!dateStr) return false;
      const target = new Date(`${dateStr}T00:00:00`);
      if (Number.isNaN(target.getTime())) return false;

      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      if (this.period === 'day') {
        return target.getTime() === todayStart.getTime();
      }
      if (this.period === 'week') {
        const weekAgo = new Date(todayStart);
        weekAgo.setDate(weekAgo.getDate() - 6);
        return target >= weekAgo && target <= todayStart;
      }
      if (this.period === 'month') {
        return target.getFullYear() === now.getFullYear() && target.getMonth() === now.getMonth();
      }
      return target.getFullYear() === now.getFullYear();
    }

    getFilteredData() {
      const store = window.dataStore;
      const categories = store.getAll('categories');
      const organizers = store.getAll('organizers');

      const initiatives = store.getAll('initiatives').filter((ini) => {
        const matchPeriod = this.isInPeriod(ini.date);
        const matchCat = this.categoryId === 'all' || ini.categoryId === this.categoryId;
        return matchPeriod && matchCat;
      });

      const allowedInitiativeIds = new Set(initiatives.map((i) => i.id));

      const participants = store.getAll('participants').filter((p) => this.isInPeriod(p.registrationDate));

      const donations = store.getAll('donations').filter((d) => {
        const matchPeriod = this.isInPeriod(d.date);
        if (!matchPeriod) return false;
        if (this.categoryId === 'all') return true;
        const linkedIni = store.getById('initiatives', d.initiativeId);
        return linkedIni ? linkedIni.categoryId === this.categoryId : allowedInitiativeIds.has(d.initiativeId);
      });

      return { categories, organizers, initiatives, participants, donations };
    }

    render() {
      const main = document.querySelector('#main-content');
      const t = window.i18n.t;
      if (!main) return;

      this.destroyCharts();
      main.innerHTML = '';

      const data = this.getFilteredData();
      const container = document.createElement('div');
      container.className = 'space-y-6';

      const header = document.createElement('div');
      header.className = 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4';

      const title = document.createElement('h2');
      title.className = 'text-xl sm:text-2xl font-bold text-ink tracking-tight';
      title.textContent = t('navDashboard');

      const filterBar = document.createElement('div');
      filterBar.className = 'flex flex-wrap items-center gap-3';

      const periodGroup = document.createElement('div');
      periodGroup.className = 'inline-flex bg-white border border-borderwarm rounded-md p-1';

      const periods = [
        { id: 'day', label: t('periodDay') },
        { id: 'week', label: t('periodWeek') },
        { id: 'month', label: t('periodMonth') },
        { id: 'year', label: t('periodYear') }
      ];

      periods.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = p.label;
        btn.className = this.period === p.id
          ? 'px-3 py-1.5 text-xs font-semibold rounded bg-forest text-white transition-colors'
          : 'px-3 py-1.5 text-xs font-medium rounded text-ink-muted hover:text-ink transition-colors';
        btn.addEventListener('click', () => {
          this.period = p.id;
          this.render();
        });
        periodGroup.appendChild(btn);
      });

      const catSelect = document.createElement('select');
      catSelect.className = 'px-3 py-2 text-xs font-medium bg-white border border-borderwarm rounded-md focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest';
      const allCatOpt = document.createElement('option');
      allCatOpt.value = 'all';
      allCatOpt.textContent = `${t('filterCategory')}: ${t('all')}`;
      catSelect.appendChild(allCatOpt);
      data.categories.forEach((cat) => {
        const opt = document.createElement('option');
        opt.value = cat.id;
        opt.textContent = window.i18n.localizeCategory(cat.name);
        catSelect.appendChild(opt);
      });
      catSelect.value = this.categoryId;
      catSelect.addEventListener('change', (event) => {
        this.categoryId = event.target.value;
        this.render();
      });

      filterBar.appendChild(periodGroup);
      filterBar.appendChild(catSelect);
      header.appendChild(title);
      header.appendChild(filterBar);
      container.appendChild(header);

      const activeCount = data.initiatives.filter((i) => i.status === 'active').length;
      const completedCount = data.initiatives.filter((i) => i.status === 'completed').length;
      const totalDonationsAmount = data.donations
        .filter((d) => d.paymentStatus === 'completed')
        .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

      const kpis = [
        {
          label: t('kpiTotalInitiatives'),
          value: String(data.initiatives.length),
          sub: t('kpiSubCities'),
          accent: 'text-forest bg-forest-tint',
          icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3z"/>'
        },
        {
          label: t('kpiActiveInitiatives'),
          value: String(activeCount),
          sub: t('kpiSubInProgress'),
          accent: 'text-[#1E6B45] bg-[#E6F4EC]',
          icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/>'
        },
        {
          label: t('kpiCompletedInitiatives'),
          value: String(completedCount),
          sub: t('kpiSubAchieved'),
          accent: 'text-[#1D4E6B] bg-[#E8F1F6]',
          icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>'
        },
        {
          label: t('kpiTotalParticipants'),
          value: String(data.participants.length),
          sub: t('kpiSubCitizens'),
          accent: 'text-forest bg-forest-tint',
          icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>'
        },
        {
          label: t('kpiTotalOrganizers'),
          value: String(data.organizers.length),
          sub: t('kpiSubAssociations'),
          accent: 'text-terracotta bg-terracotta-tint',
          icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>'
        },
        {
          label: t('kpiTotalDonations'),
          value: window.i18n.formatCurrency(totalDonationsAmount),
          sub: t('kpiSubCompletedDonations'),
          accent: 'text-terracotta bg-terracotta-tint',
          icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>'
        }
      ];

      const kpiGrid = document.createElement('div');
      kpiGrid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4';

      kpis.forEach((kpi) => {
        const card = document.createElement('div');
        card.className = 'bg-white border border-borderwarm rounded-lg p-5 flex flex-col justify-between';

        const top = document.createElement('div');
        top.className = 'flex items-center justify-between gap-3';
        const label = document.createElement('span');
        label.className = 'text-xs font-semibold text-ink-muted';
        label.textContent = kpi.label;
        const iconBox = document.createElement('div');
        iconBox.className = `w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${kpi.accent}`;
        iconBox.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">${kpi.icon}</svg>`;
        top.appendChild(label);
        top.appendChild(iconBox);

        const val = document.createElement('p');
        val.className = 'mt-3 text-2xl font-bold text-ink tabular-nums tracking-tight';
        val.textContent = kpi.value;

        const sub = document.createElement('p');
        sub.className = 'mt-1.5 text-xs text-ink-muted';
        sub.textContent = kpi.sub;

        card.appendChild(top);
        card.appendChild(val);
        card.appendChild(sub);
        kpiGrid.appendChild(card);
      });

      container.appendChild(kpiGrid);

      const chartsGrid = document.createElement('div');
      chartsGrid.className = 'grid grid-cols-1 lg:grid-cols-2 gap-5';

      const makeChartCard = (chartTitle, fullWidth = false) => {
        const card = document.createElement('div');
        card.className = `bg-white border border-borderwarm rounded-lg p-5 ${fullWidth ? 'lg:col-span-2' : ''}`;
        const h3 = document.createElement('h3');
        h3.className = 'text-sm font-bold text-ink mb-4';
        h3.textContent = chartTitle;
        const canvasWrap = document.createElement('div');
        canvasWrap.className = 'relative h-64';
        const canvas = document.createElement('canvas');
        canvasWrap.appendChild(canvas);
        card.appendChild(h3);
        card.appendChild(canvasWrap);
        chartsGrid.appendChild(card);
        return canvas;
      };

      const pieCanvas = makeChartCard(t('chartByCategory'));
      const donutCanvas = makeChartCard(t('chartByStatus'));
      const barCanvas = makeChartCard(t('chartByCity'));
      const lineCanvas = makeChartCard(t('chartTrend'));
      const areaCanvas = makeChartCard(t('chartDonationsArea'), true);

      container.appendChild(chartsGrid);
      main.appendChild(container);

      this.buildCharts(data, { pieCanvas, donutCanvas, barCanvas, lineCanvas, areaCanvas });
    }

    buildTimeBuckets(data) {
      const now = new Date();
      const lang = window.i18n.getLang();
      const locale = lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-US' : 'fr-FR';

      if (this.period === 'day') {
        const todayIso = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString().slice(0, 10);
        return [{ key: todayIso, label: window.i18n.formatDate(todayIso) }];
      }

      if (this.period === 'week') {
        const buckets = [];
        for (let offset = 6; offset >= 0; offset -= 1) {
          const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
          const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          const label = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric' }).format(d);
          buckets.push({ key: iso, label });
        }
        return buckets;
      }

      if (this.period === 'month') {
        const year = now.getFullYear();
        const month = now.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const buckets = [];
        for (let startDay = 1; startDay <= daysInMonth; startDay += 7) {
          const endDay = Math.min(startDay + 6, daysInMonth);
          buckets.push({
            key: `${startDay}-${endDay}`,
            label: `${startDay}–${endDay}`,
            match: (dateStr) => {
              const dt = new Date(`${dateStr}T00:00:00`);
              return dt.getFullYear() === year && dt.getMonth() === month && dt.getDate() >= startDay && dt.getDate() <= endDay;
            }
          });
        }
        return buckets;
      }

      const year = now.getFullYear();
      const buckets = [];
      for (let m = 0; m < 12; m += 1) {
        const prefix = `${year}-${String(m + 1).padStart(2, '0')}`;
        const label = new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(year, m, 1));
        buckets.push({ key: prefix, label });
      }
      return buckets;
    }

    buildCharts(data, canvases) {
      if (typeof window.Chart === 'undefined') return;
      const t = window.i18n.t;
      const fontFamily = window.i18n.getLang() === 'ar' ? 'Cairo, sans-serif' : 'Plus Jakarta Sans, sans-serif';
      window.Chart.defaults.font.family = fontFamily;
      window.Chart.defaults.color = '#5C645E';

      const catLabels = data.categories.map((c) => window.i18n.localizeCategory(c.name));
      const catCounts = data.categories.map((c) =>
        data.initiatives.filter((i) => i.categoryId === c.id).length
      );

      this.charts.push(new window.Chart(canvases.pieCanvas, {
        type: 'pie',
        data: {
          labels: catLabels,
          datasets: [{
            data: catCounts,
            backgroundColor: CHART_COLORS,
            borderColor: '#FFFFFF',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } }
          }
        }
      }));

      const statusLabels = INITIATIVE_STATUSES.map((s) => window.i18n.statusLabel(s));
      const statusCounts = INITIATIVE_STATUSES.map((s) =>
        data.initiatives.filter((i) => i.status === s).length
      );

      this.charts.push(new window.Chart(canvases.donutCanvas, {
        type: 'doughnut',
        data: {
          labels: statusLabels,
          datasets: [{
            data: statusCounts,
            backgroundColor: ['#1B4332', '#1D4E6B', '#D49A42', '#9E2A2B'],
            borderColor: '#FFFFFF',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } }
          }
        }
      }));

      const cityInitiatives = CITIES.map((city) => data.initiatives.filter((i) => i.city === city).length);
      const cityParticipants = CITIES.map((city) => data.participants.filter((p) => p.city === city).length);

      this.charts.push(new window.Chart(canvases.barCanvas, {
        type: 'bar',
        data: {
          labels: CITIES.map((city) => window.i18n.localizeCity(city)),
          datasets: [
            {
              label: t('chartDatasetInitiatives'),
              data: cityInitiatives,
              backgroundColor: '#1B4332',
              borderRadius: 4
            },
            {
              label: t('chartDatasetParticipants'),
              data: cityParticipants,
              backgroundColor: '#C25E3E',
              borderRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#EFECE6' } },
            x: { grid: { display: false } }
          },
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12 } }
          }
        }
      }));

      const buckets = this.buildTimeBuckets(data);
      const matchBucket = (bucket, dateStr) => {
        if (!dateStr) return false;
        if (bucket.match) return bucket.match(dateStr);
        return dateStr.startsWith(bucket.key);
      };

      const iniSeries = buckets.map((b) => data.initiatives.filter((i) => matchBucket(b, i.date)).length);
      const parSeries = buckets.map((b) => data.participants.filter((p) => matchBucket(b, p.registrationDate)).length);

      this.charts.push(new window.Chart(canvases.lineCanvas, {
        type: 'line',
        data: {
          labels: buckets.map((b) => b.label),
          datasets: [
            {
              label: t('chartDatasetInitiatives'),
              data: iniSeries,
              borderColor: '#1B4332',
              backgroundColor: '#1B4332',
              tension: 0.3,
              fill: false
            },
            {
              label: t('chartDatasetParticipants'),
              data: parSeries,
              borderColor: '#C25E3E',
              backgroundColor: '#C25E3E',
              tension: 0.3,
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#EFECE6' } },
            x: { grid: { display: false } }
          },
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12 } }
          }
        }
      }));

      const donationSeries = buckets.map((b) =>
        data.donations
          .filter((d) => d.paymentStatus === 'completed' && matchBucket(b, d.date))
          .reduce((sum, d) => sum + (Number(d.amount) || 0), 0)
      );

      this.charts.push(new window.Chart(canvases.areaCanvas, {
        type: 'line',
        data: {
          labels: buckets.map((b) => b.label),
          datasets: [
            {
              label: t('chartDatasetDonations'),
              data: donationSeries,
              borderColor: '#1B4332',
              backgroundColor: 'rgba(27, 67, 50, 0.14)',
              borderWidth: 2,
              pointRadius: 3,
              tension: 0.35,
              fill: true
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, grid: { color: '#EFECE6' } },
            x: { grid: { display: false } }
          },
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 12 } }
          }
        }
      }));
    }
  }

  window.dashboardManager = new DashboardManager();
})();
