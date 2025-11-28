const API_BASE = '';
const HERO_DEFAULT = '--';
let radarChart = null;

const heroAvgReadinessEl = document.getElementById('heroAvgReadiness');
const heroHighPerformersEl = document.getElementById('heroHighPerformers');
const heroAtRiskEl = document.getElementById('heroAtRisk');
const heroModulesEl = document.getElementById('heroModules');
const readinessStagesEl = document.getElementById('readinessStages');
const modulesGridEl = document.getElementById('modulesGrid');
const notificationsListEl = document.getElementById('notificationsList');
const analyticsTotalsEl = document.getElementById('analyticsTotals');
const readinessTrendEl = document.getElementById('readinessTrend');
const darkModeToggle = document.getElementById('darkModeToggle');
const yearFooterEl = document.getElementById('year');
const radarCanvas = document.getElementById('radarCanvas');

async function fetchJSON(pathname, options = {}) {
  const response = await fetch(`${API_BASE}${pathname}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || `Request failed (${response.status})`);
  }
  return response.json();
}

function formatPercent(value) {
  if (Number.isNaN(value) || !Number.isFinite(value)) return '0%';
  return `${Math.round(value * 100)}%`;
}

function setHeroMetrics({ totals, moduleCompletion }) {
  heroAvgReadinessEl.textContent = `${Math.round((totals.averageReadiness || 0) * 100)}%`;
  heroHighPerformersEl.textContent = totals.highPerformers ?? HERO_DEFAULT;
  heroAtRiskEl.textContent = totals.atRisk ?? HERO_DEFAULT;
  heroModulesEl.textContent = moduleCompletion?.length ?? HERO_DEFAULT;
}

function renderReadinessTrend(trend = []) {
  readinessTrendEl.innerHTML = '';
  if (!trend.length) {
    readinessTrendEl.innerHTML = '<p class="text-light-emphasis">No cohort data yet.</p>';
    return;
  }
  trend
    .sort((a, b) => a.year - b.year)
    .forEach((entry) => {
      const card = document.createElement('div');
      card.className = 'col-md-6';
      card.innerHTML = `
        <div class="p-3 rounded-4 border border-secondary-subtle">
          <div class="d-flex justify-content-between align-items-baseline">
            <h6 class="text-accent mb-0">Year ${entry.year}</h6>
            <small class="text-light-emphasis">${entry.cohortSize} students</small>
          </div>
          <div class="mt-3">
            <div class="d-flex justify-content-between small text-light-emphasis">
              <span>Avg readiness</span>
              <strong>${formatPercent(entry.averageReadiness)}</strong>
            </div>
            <div class="d-flex justify-content-between small text-light-emphasis">
              <span>High performers</span>
              <strong>${entry.highPerformers}</strong>
            </div>
            <div class="d-flex justify-content-between small text-light-emphasis">
              <span>At risk</span>
              <strong>${entry.atRisk}</strong>
            </div>
          </div>
        </div>`;
      readinessTrendEl.appendChild(card);
    });
}

function renderAnalyticsTotals(totals = {}) {
  analyticsTotalsEl.innerHTML = `
    <h5 class="mb-3">Totals</h5>
    <p class="mb-1 text-light-emphasis">Students tracked</p>
    <h3>${totals.students || 0}</h3>
    <p class="mb-1 text-light-emphasis">Average readiness</p>
    <h3>${formatPercent(totals.averageReadiness)}</h3>
    <div class="small text-light-emphasis">High performers: ${totals.highPerformers || 0}</div>
    <div class="small text-light-emphasis">At risk: ${totals.atRisk || 0}</div>
  `;
}

function renderRadar(skillCoverage = []) {
  const labels = skillCoverage.map((entry) => entry.category.toUpperCase());
  const values = skillCoverage.map((entry) => (entry.skills[0]?.count ?? 0));

  if (radarChart) {
    radarChart.destroy();
  }
  radarChart = new Chart(radarCanvas, {
    type: 'radar',
    data: {
      labels,
      datasets: [
        {
          label: 'Skill momentum',
          data: values,
          backgroundColor: 'rgba(106, 231, 255, 0.2)',
          borderColor: 'rgba(106, 231, 255, 0.8)',
          borderWidth: 2,
          pointBackgroundColor: '#6ae7ff',
        },
      ],
    },
    options: {
      scales: {
        r: {
          beginAtZero: true,
          angleLines: { color: 'rgba(255,255,255,0.1)' },
          grid: { color: 'rgba(255,255,255,0.1)' },
          ticks: { display: false },
          pointLabels: { color: '#fff' },
        },
      },
      plugins: { legend: { display: false } },
    },
  });
}

function renderReadinessStages(stages = []) {
  readinessStagesEl.innerHTML = '';
  if (!stages.length) {
    readinessStagesEl.innerHTML = '<p class="text-center text-light-emphasis">No stages available.</p>';
    return;
  }
  stages.forEach((stage) => {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-xl-3';
    col.innerHTML = `
      <div class="glass-card h-100 p-4">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h5 class="mb-0">${stage.label}</h5>
          <span class="badge text-bg-dark">Year ${stage.stage.split('-')[1]?.toUpperCase?.() || ''}</span>
        </div>
        <p class="small text-light-emphasis">${stage.description}</p>
        <h6 class="mt-3">Pillars</h6>
        <ul class="card-list">
          ${stage.pillars.map((pillar) => `<li>${pillar}</li>`).join('')}
        </ul>
        <h6 class="mt-3">Actions</h6>
        <ul class="card-list">
          ${stage.recommendedActions.map((action) => `<li>${action}</li>`).join('')}
        </ul>
        <div class="mt-3 small text-light-emphasis">
          <strong>Resources:</strong>
          ${stage.resources.map((resource) => resource.label).join(', ')}
        </div>
      </div>`;
    readinessStagesEl.appendChild(col);
  });
}

function renderModules(modules = []) {
  modulesGridEl.innerHTML = '';
  if (!modules.length) {
    modulesGridEl.innerHTML = '<p class="text-center text-light-emphasis">No modules found.</p>';
    return;
  }
  modules.forEach((module) => {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-xl-4';
    col.innerHTML = `
      <div class="glass-card h-100 p-4">
        <p class="small text-accent text-uppercase mb-1">Year ${module.year} · ${module.category}</p>
        <h5>${module.title}</h5>
        <p class="text-light-emphasis">${module.description}</p>
        <div class="d-flex flex-wrap gap-2">
          ${module.focusAreas.map((area) => `<span class="module-pill">${area}</span>`).join('')}
        </div>
      </div>`;
    modulesGridEl.appendChild(col);
  });
}

function renderNotifications(notifications = []) {
  notificationsListEl.innerHTML = '';
  if (!notifications.length) {
    notificationsListEl.innerHTML = '<p class="text-center text-light-emphasis">No alerts yet.</p>';
    return;
  }
  notifications.forEach((notification) => {
    const col = document.createElement('div');
    col.className = 'col-md-4';
    col.innerHTML = `
      <div class="glass-card notification-card ${notification.category} p-4 h-100">
        <small class="text-light-emphasis text-uppercase">${notification.category}</small>
        <h5>${notification.title}</h5>
        <p class="text-light-emphasis">${notification.message}</p>
        <div class="small">Audience: ${notification.audience}</div>
        <div class="small mb-2">${new Date(notification.createdAt).toLocaleString()}</div>
        ${
          notification.actionUrl
            ? `<a href="${notification.actionUrl}" class="btn btn-sm btn-outline-light">Open</a>`
            : ''
        }
      </div>`;
    notificationsListEl.appendChild(col);
  });
}

function renderStudentDashboard(data) {
  studentStatusBadge.className = 'badge text-bg-success';
  studentStatusBadge.textContent = 'Connected';
  const progress = data.progress || {};
  studentPanelEl.innerHTML = `
    <div class="row g-3">
      <div class="col-12">
        <div class="d-flex justify-content-between">
          <div>
            <h5>${data.profile.name}</h5>
            <small>${data.profile.email}</small>
          </div>
          <div class="text-end">
            <p class="mb-1 text-light-emphasis">Year ${data.profile.year}</p>
            <p class="mb-0 text-accent">Readiness ${formatPercent(data.profile.readinessScore)}</p>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <h6>Academics</h6>
        <ul class="card-list">
          <li>CGPA: ${data.academics.cgpa}</li>
          <li>Attendance: ${data.academics.attendance}%</li>
          <li>Backlogs: ${data.academics.backlogs}</li>
        </ul>
      </div>
      <div class="col-md-6">
        <h6>Skills focus</h6>
        <p class="small text-light-emphasis">${data.skills.technical.join(', ')} · ${
          data.skills.soft.join(', ')
        }</p>
      </div>
      <div class="col-12">
        <div class="progress" role="progressbar">
          <div class="progress-bar" style="width: ${
            progress.totalModules ? (progress.completed / progress.totalModules) * 100 : 0
          }%"></div>
        </div>
        <div class="d-flex justify-content-between small text-light-emphasis mt-2">
          <span>${progress.completed ?? 0} completed</span>
          <span>${progress.inProgress ?? 0} in progress</span>
          <span>${progress.totalModules ?? 0} total</span>
        </div>
      </div>
      <div class="col-12">
        <h6>Recommended modules</h6>
        <div class="d-flex flex-wrap gap-2">
          ${data.recommendedModules
            .map((module) => `<span class="module-pill">${module.title}</span>`)
            .join('')}
        </div>
      </div>
      <div class="col-12">
        <h6>Action items</h6>
        <ul class="card-list">
          ${data.actionItems.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>
    </div>`;
}

function renderCoordinatorDashboard(data) {
  coordinatorStatusBadge.className = 'badge text-bg-success';
  coordinatorStatusBadge.textContent = 'Connected';
  coordinatorPanelEl.innerHTML = `
    <div class="row g-3">
      <div class="col-md-4">
        <div class="glass-card p-3">
          <h6>Students</h6>
          <p class="display-6">${data.totals.students}</p>
        </div>
      </div>
      <div class="col-md-4">
        <div class="glass-card p-3">
          <h6>Avg readiness</h6>
          <p class="display-6">${formatPercent(data.totals.averageReadiness)}</p>
        </div>
      </div>
      <div class="col-md-4">
        <div class="glass-card p-3">
          <h6>Backlog risk</h6>
          <p class="display-6">${data.totals.backlogRisk}</p>
        </div>
      </div>
      <div class="col-12">
        <h6>Stage distribution</h6>
        <div class="d-flex flex-wrap gap-3">
          ${data.stageDistribution
            .map(
              (stage) => `
              <div>
                <span class="text-accent">${stage.label}</span>
                <div class="small text-light-emphasis">${stage.count} students</div>
              </div>`,
            )
            .join('')}
        </div>
      </div>
      <div class="col-12">
        <h6>Module coverage</h6>
        <div class="row g-3">
          ${data.moduleCoverage
            .slice(0, 4)
            .map(
              (module) => `
              <div class="col-md-6">
                <div class="glass-card p-3">
                  <strong>${module.title}</strong>
                  <div class="progress mt-2" role="progressbar">
                    <div class="progress-bar" style="width: ${formatPercent(module.completionRate)}"></div>
                  </div>
                  <small class="text-light-emphasis">${formatPercent(module.completionRate)} complete</small>
                </div>
              </div>`,
            )
            .join('')}
        </div>
      </div>
      <div class="col-12">
        <h6>Risk students</h6>
        <div class="card-list">
          ${data.riskStudents
            .map(
              (student) => `
              <div class="d-flex justify-content-between py-2">
                <span>${student.name} (Year ${student.year})</span>
                <small class="text-light-emphasis">Readiness ${formatPercent(
                  student.readinessScore,
                )}</small>
              </div>`,
            )
            .join('')}
        </div>
      </div>
    </div>`;
}

async function initAnalytics() {
  try {
    const analytics = await fetchJSON('/api/analytics');
    setHeroMetrics(analytics);
    renderAnalyticsTotals(analytics.totals);
    renderReadinessTrend(analytics.readinessTrend);
    renderRadar(analytics.skillCoverage);
  } catch (error) {
    console.error(error);
    heroAvgReadinessEl.textContent = HERO_DEFAULT;
  }
}

async function initReadiness() {
  try {
    const stages = await fetchJSON('/api/readiness');
    renderReadinessStages(stages);
  } catch (error) {
    console.error(error);
  }
}

async function initModules() {
  try {
    const modules = await fetchJSON('/api/modules');
    renderModules(modules);
  } catch (error) {
    console.error(error);
  }
}

async function initNotifications() {
  try {
    const notifications = await fetchJSON('/api/notifications');
    renderNotifications(notifications);
  } catch (error) {
    console.error(error);
  }
}

function initDarkModeToggle() {
  const storedTheme = localStorage.getItem('careercompass-theme');
  const rootHtml = document.documentElement;
  if (storedTheme) {
    rootHtml.setAttribute('data-bs-theme', storedTheme);
    darkModeToggle.textContent = storedTheme === 'dark' ? '☼ Light Mode' : '☾ Dark Mode';
  }
  darkModeToggle.addEventListener('click', () => {
    const currentTheme = rootHtml.getAttribute('data-bs-theme');
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    rootHtml.setAttribute('data-bs-theme', nextTheme);
    localStorage.setItem('careercompass-theme', nextTheme);
    darkModeToggle.textContent = nextTheme === 'dark' ? '☼ Light Mode' : '☾ Dark Mode';
  });
}

function init() {
  initDarkModeToggle();
  initAnalytics();
  initReadiness();
  initModules();
  initNotifications();
  yearFooterEl.textContent = new Date().getFullYear();
}

init();
