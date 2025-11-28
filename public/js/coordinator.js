const API_BASE = '';

const loginForm = document.getElementById('coordinatorLoginForm');
const logoutBtn = document.getElementById('coordinatorLogout');
const statusBadge = document.getElementById('coordinatorStatus');
const loginSection = document.getElementById('coordinatorLoginSection');
const dashboardSection = document.getElementById('coordinatorDashboard');
const filterForm = document.getElementById('filterForm');
const highlightsCard = document.getElementById('coordinatorHighlights');
const stageCard = document.getElementById('stageDistribution');
const moduleCard = document.getElementById('moduleCoverage');
const studentsTableBody = document.getElementById('studentsTableBody');
const toastContainer = document.getElementById('toastContainer');
const roadmapForm = document.getElementById('roadmapForm');
const roadmapManageSelect = document.getElementById('roadmapManageSelect');
const roadmapYearsSelect = document.getElementById('roadmapYearsSelect');
const roadmapResetBtn = document.getElementById('roadmapResetBtn');
const roadmapIdField = document.getElementById('roadmapIdField');
const skillBroadcastForm = document.getElementById('skillBroadcastForm');
const skillBroadcastResult = document.getElementById('skillBroadcastResult');

const state = {
  session: null,
  filters: {},
  dashboard: null,
  students: [],
  roadmaps: [],
};

let stageChart = null;
let moduleChart = null;

function summarizeSkills(skillMatrix = []) {
  if (!skillMatrix.length) {
    return {
      count: 0,
      description: 'No skills logged yet.',
    };
  }
  const preview = skillMatrix
    .slice(0, 3)
    .map((skill) => skill.name)
    .join(', ');
  const extra = skillMatrix.length > 3 ? ` +${skillMatrix.length - 3} more` : '';
  return {
    count: skillMatrix.length,
    description: `${preview}${extra}`,
  };
}

function populateRoadmapManageSelect(roadmaps = []) {
  if (!roadmapManageSelect) return;
  const currentValue = roadmapManageSelect.value;
  roadmapManageSelect.innerHTML = '<option value="">Create new roadmap</option>';
  roadmaps.forEach((roadmap) => {
    const option = document.createElement('option');
    option.value = roadmap.id;
    option.textContent = roadmap.title;
    roadmapManageSelect.appendChild(option);
  });
  if (currentValue && roadmaps.some((roadmap) => roadmap.id === currentValue)) {
    roadmapManageSelect.value = currentValue;
  }
}

function resetRoadmapForm() {
  if (!roadmapForm) return;
  roadmapForm.reset();
  if (roadmapYearsSelect) {
    Array.from(roadmapYearsSelect.options).forEach((option) => {
      option.selected = false;
    });
  }
  if (roadmapIdField) roadmapIdField.value = '';
  if (roadmapManageSelect) roadmapManageSelect.value = '';
}

function setRoadmapFormValues(roadmap) {
  if (!roadmapForm) return;
  resetRoadmapForm();
  if (!roadmap) return;
  if (roadmapIdField) roadmapIdField.value = roadmap.id;
  roadmapForm.elements.title.value = roadmap.title || '';
  roadmapForm.elements.description.value = roadmap.description || '';
  if (roadmapYearsSelect) {
    const years = roadmap.targetYears || [];
    Array.from(roadmapYearsSelect.options).forEach((option) => {
      option.selected = years.includes(Number(option.value));
    });
  }
  roadmapForm.elements.coreSkills.value = roadmap.coreSkills?.join(', ') || '';
  roadmapForm.elements.milestones.value = roadmap.milestones?.join('\n') || '';
  roadmapForm.elements.recommendedModules.value = roadmap.recommendedModules?.join(', ') || '';
  if (roadmapManageSelect) {
    roadmapManageSelect.value = roadmap.id;
  }
}

async function fetchJSON(pathname, options = {}) {
  const response = await fetch(`${API_BASE}${pathname}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${response.status})`);
  }
  return response.json();
}

function setStatus(text, variant = 'secondary') {
  statusBadge.textContent = text;
  statusBadge.className = `status-badge text-bg-${variant}`;
}

function showToast(message, variant = 'info') {
  if (!toastContainer) {
    window.alert?.(message);
    return;
  }
  const toastEl = document.createElement('div');
  toastEl.className = `toast align-items-center text-bg-${variant} border-0`;
  toastEl.role = 'alert';
  toastEl.ariaLive = 'assertive';
  toastEl.ariaAtomic = 'true';
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>`;
  toastContainer.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl, { delay: 4000, autohide: true });
  toast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

function persistSession(session) {
  state.session = session;
  localStorage.setItem('careercompass-coordinator-session', JSON.stringify(session));
}

function restoreSession() {
  const stored = localStorage.getItem('careercompass-coordinator-session');
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored);
    state.session = parsed;
    return parsed;
  } catch (error) {
    console.warn('Unable to parse coordinator session', error);
    return null;
  }
}

function clearSession() {
  localStorage.removeItem('careercompass-coordinator-session');
  state.session = null;
}

function renderHighlights(dashboard) {
  const totals = dashboard?.totals || {};
  highlightsCard.innerHTML = `
    <h4 class="h5 mb-3">Highlights</h4>
    <ul class="card-list">
      <li>Students: ${totals.students || 0}</li>
      <li>Average readiness: ${Math.round((totals.averageReadiness || 0) * 100)}%</li>
      <li>Backlog risk: ${totals.backlogRisk || 0}</li>
    </ul>
    <h6 class="mt-3">Risk Watchlist</h6>
    <ul class="card-list">
      ${dashboard.riskStudents
        .slice(0, 3)
        .map(
          (student) =>
            `<li>${student.name} · Year ${student.year} · ${Math.round((student.readinessScore || 0) * 100)}%</li>`,
        )
        .join('') || '<li>All cohorts stable</li>'}
    </ul>
  `;
}

function renderStageDistribution(dashboard) {
  const stages = dashboard.stageDistribution || [];
  if (!stages.length) {
    stageCard.innerHTML = `
      <h4 class="h5 mb-3">Stage Distribution</h4>
      <p class="text-light-emphasis mb-0">No stage data yet.</p>
    `;
    stageChart?.destroy();
    stageChart = null;
    return;
  }
  stageCard.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="h5 mb-0">Stage Distribution</h4>
      <small class="text-light-emphasis">${stages.reduce((sum, item) => sum + item.count, 0)} students</small>
    </div>
    <canvas id="stageDistributionChart" height="220"></canvas>
  `;
  const canvas = stageCard.querySelector('#stageDistributionChart');
  const labels = stages.map((stage) => stage.label);
  const values = stages.map((stage) => stage.count);
  if (stageChart) stageChart.destroy();
  stageChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: ['#818cf8', '#38bdf8', '#34d399', '#fbbf24', '#f87171'],
          borderWidth: 0,
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#fff' },
        },
      },
    },
  });
}

function renderModuleCoverage(dashboard) {
  const modules = (dashboard.moduleCoverage || []).slice(0, 5);
  if (!modules.length) {
    moduleCard.innerHTML = `
      <h4 class="h5 mb-3">Module Coverage</h4>
      <p class="text-light-emphasis mb-0">No module insights yet.</p>
    `;
    moduleChart?.destroy();
    moduleChart = null;
    return;
  }
  moduleCard.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="h5 mb-0">Module Coverage</h4>
      <small class="text-light-emphasis">Top ${modules.length} modules</small>
    </div>
    <canvas id="moduleCoverageChart" height="240"></canvas>
  `;
  const canvas = moduleCard.querySelector('#moduleCoverageChart');
  const labels = modules.map((module) => module.title);
  const values = modules.map((module) => Math.round((module.completionRate || 0) * 100));
  if (moduleChart) moduleChart.destroy();
  moduleChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: '#38bdf8',
          borderRadius: 8,
        },
      ],
    },
    options: {
      scales: {
        x: {
          ticks: { color: '#fff' },
          grid: { display: false },
        },
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { color: '#fff', callback: (value) => `${value}%` },
          grid: { color: 'rgba(255,255,255,0.1)' },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `${context.parsed.y ?? context.parsed}% complete`,
          },
        },
      },
    },
  });
}

function levelToScore(level) {
  const key = level?.toLowerCase?.() || '';
  if (key === 'advanced') return 100;
  if (key === 'intermediate') return 66;
  if (key === 'beginner') return 33;
  return 0;
}

function summarizeSkillProgress(skillMatrix = []) {
  if (!skillMatrix.length) {
    return { percent: 0, label: 'No skills', variant: 'secondary' };
  }
  const percent = Math.round(
    skillMatrix.reduce((sum, skill) => sum + levelToScore(skill.level), 0) / Math.max(skillMatrix.length, 1),
  );
  let label = 'Beginner';
  let variant = 'warning';
  if (percent >= 80) {
    label = 'Advanced';
    variant = 'success';
  } else if (percent >= 50) {
    label = 'Intermediate';
    variant = 'info';
  }
  return { percent, label, variant };
}

function renderStudentsTable(students) {
  if (!students.length) {
    studentsTableBody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-light-emphasis">No students match filters.</td>
      </tr>`;
    return;
  }
  studentsTableBody.innerHTML = students
    .map((student) => {
      const skills = Array.isArray(student.skillMatrix) ? student.skillMatrix : [];
      const { count, description } = summarizeSkills(skills);
      const { percent, label, variant } = summarizeSkillProgress(skills);
      return `
        <tr data-student-id="${student.id}">
          <td>${student.id}</td>
          <td>${student.name}</td>
          <td>${student.year}</td>
          <td>${student.department}</td>
          <td>
            <div class="fw-semibold">${count} skills</div>
            <div class="text-light-emphasis small">${description}</div>
            <div class="progress mt-2" role="progressbar">
              <div class="progress-bar bg-${variant}" style="width: ${percent}%"></div>
            </div>
            <small class="text-light-emphasis">${label} · ${percent}%</small>
          </td>
          <td>
            <select class="form-select form-select-sm roadmap-select" data-student-id="${student.id}">
              <option value="">None</option>
              ${state.roadmaps
                .map(
                  (roadmap) => `
                    <option value="${roadmap.id}" ${roadmap.id === student.selectedRoadmapId ? 'selected' : ''}>
                      ${roadmap.title}
                    </option>`,
                )
                .join('')}
            </select>
          </td>
          <td>
            <input
              type="text"
              class="form-control form-control-sm next-action-input"
              data-student-id="${student.id}"
              value="${student.placementPlan?.nextAction || ''}"
            />
          </td>
          <td>
            <button class="btn btn-sm btn-outline-light save-plan" data-student-id="${student.id}">Save</button>
          </td>
        </tr>`;
    })
    .join('');
}

async function fetchCoordinatorData() {
  const params = new URLSearchParams(state.filters).toString();
  const [dashboard, students] = await Promise.all([
    fetchJSON(`/api/dashboards/coordinator?${params}`),
    fetchJSON(`/api/students?${params}`),
  ]);
  state.dashboard = dashboard;
  state.students = students;
  return { dashboard, students };
}

async function loadRoadmaps({ force = false } = {}) {
  if (!force && state.roadmaps.length) {
    populateRoadmapManageSelect(state.roadmaps);
    return state.roadmaps;
  }
  const roadmaps = await fetchJSON('/api/roadmaps');
  state.roadmaps = roadmaps;
  populateRoadmapManageSelect(roadmaps);
  return roadmaps;
}

async function refreshDashboard() {
  if (!state.session) return;
  setStatus('Syncing data…', 'info');
  await loadRoadmaps();
  const { dashboard, students } = await fetchCoordinatorData();
  renderHighlights(dashboard);
  renderStageDistribution(dashboard);
  renderModuleCoverage(dashboard);
  renderStudentsTable(students);
  loginSection.classList.add('d-none');
  dashboardSection.classList.remove('d-none');
  logoutBtn.classList.remove('d-none');
  setStatus(`Connected as ${state.session.name}`, 'success');
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const payload = {
    username: formData.get('username'),
    password: formData.get('password'),
  };
  try {
    setStatus('Authenticating…', 'info');
    const session = await fetchJSON('/api/auth/coordinator', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    persistSession(session);
    await refreshDashboard();
    showToast(`Welcome back, ${session.name}!`, 'success');
  } catch (error) {
    setStatus('Login failed', 'danger');
    showToast(error.message, 'danger');
  }
});

logoutBtn.addEventListener('click', () => {
  clearSession();
  state.dashboard = null;
  state.students = [];
  loginSection.classList.remove('d-none');
  dashboardSection.classList.add('d-none');
  logoutBtn.classList.add('d-none');
  setStatus('Logged out', 'secondary');
});

filterForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(filterForm);
  state.filters = {
    year: formData.get('year') || '',
    department: formData.get('department')?.trim() || '',
  };
  Object.keys(state.filters).forEach((key) => {
    if (!state.filters[key]) delete state.filters[key];
  });
  await refreshDashboard();
  showToast('Filters applied.', 'info');
});

studentsTableBody.addEventListener('change', async (event) => {
  if (event.target.classList.contains('roadmap-select')) {
    const studentId = event.target.dataset.studentId;
    const roadmapId = event.target.value;
    try {
      await fetchJSON(`/api/students/${studentId}/roadmap`, {
        method: 'PATCH',
        body: JSON.stringify({ roadmapId }),
      });
      await refreshDashboard();
      showToast('Roadmap updated.', 'success');
    } catch (error) {
      showToast(error.message, 'danger');
    }
  }
});

studentsTableBody.addEventListener('click', async (event) => {
  if (event.target.classList.contains('save-plan')) {
    const studentId = event.target.dataset.studentId;
    const input = studentsTableBody.querySelector(`input.next-action-input[data-student-id="${studentId}"]`);
    try {
      await fetchJSON(`/api/students/${studentId}/plan`, {
        method: 'PATCH',
        body: JSON.stringify({ nextAction: input.value }),
      });
      await refreshDashboard();
      showToast('Next action saved.', 'success');
    } catch (error) {
      showToast(error.message, 'danger');
    }
  }
});

async function init() {
  const session = restoreSession();
  if (session) {
    await refreshDashboard();
  }

  roadmapManageSelect?.addEventListener('change', () => {
    const selectedId = roadmapManageSelect.value;
    const roadmap = state.roadmaps.find((entry) => entry.id === selectedId);
    if (roadmap) {
      setRoadmapFormValues(roadmap);
    } else {
      resetRoadmapForm();
    }
  });

  roadmapResetBtn?.addEventListener('click', () => {
    resetRoadmapForm();
  });

  roadmapForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(roadmapForm);
    const targetYears = formData
      .getAll('targetYears')
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value));
    if (!targetYears.length) {
      showToast('Pick at least one target year for the roadmap.', 'warning');
      return;
    }
    const roadmapId = roadmapIdField?.value?.trim();
    const payload = {
      title: formData.get('title'),
      description: formData.get('description'),
      targetYears,
      coreSkills: formData.get('coreSkills'),
      milestones: formData.get('milestones'),
      recommendedModules: formData.get('recommendedModules'),
    };
    try {
      const endpoint = roadmapId ? `/api/roadmaps/${roadmapId}` : '/api/roadmaps';
      const method = roadmapId ? 'PUT' : 'POST';
      const saved = await fetchJSON(endpoint, {
        method,
        body: JSON.stringify(payload),
      });
      await loadRoadmaps({ force: true });
      setRoadmapFormValues(saved);
      renderStudentsTable(state.students);
      showToast('Roadmap saved.', 'success');
    } catch (error) {
      showToast(error.message, 'danger');
    }
  });

  skillBroadcastForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(skillBroadcastForm);
    const payload = {
      name: formData.get('name'),
      level: formData.get('level'),
      notificationTitle: formData.get('notificationTitle') || undefined,
      notificationMessage: formData.get('notificationMessage') || undefined,
      notifyAll: skillBroadcastForm.elements.notifyAll?.checked !== false,
    };
    try {
      const summary = await fetchJSON('/api/students/skills/broadcast', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (skillBroadcastResult) {
        skillBroadcastResult.textContent = `Updated ${summary.affectedStudents} of ${summary.totalStudents} students.`;
      }
      skillBroadcastForm.reset();
      if (skillBroadcastForm.elements.notifyAll) {
        skillBroadcastForm.elements.notifyAll.checked = true;
      }
      await refreshDashboard();
      showToast('Skill broadcast completed.', 'success');
    } catch (error) {
      showToast(error.message, 'danger');
    }
  });
}

init();
