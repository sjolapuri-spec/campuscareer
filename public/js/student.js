const API_BASE = '';

const loginForm = document.getElementById('studentLoginForm');
const registerForm = document.getElementById('studentRegisterForm');
const logoutBtn = document.getElementById('studentLogout');
const statusBadge = document.getElementById('loginStatus');
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const profileCard = document.getElementById('studentProfile');
const readinessCard = document.getElementById('studentReadiness');
const skillList = document.getElementById('skillList');
const skillsCount = document.getElementById('skillsCount');
const addSkillForm = document.getElementById('addSkillForm');
const learningLogForm = document.getElementById('learningLogForm');
const learningLogList = document.getElementById('learningLog');
const logCount = document.getElementById('logCount');
const roadmapSelector = document.getElementById('roadmapSelector');
const roadmapSummary = document.getElementById('roadmapSummary');
const nextActionsCard = document.getElementById('nextActions');
const moduleProgressList = document.getElementById('moduleProgressList');
const moduleProgressForm = document.getElementById('moduleProgressForm');
const moduleSelect = document.getElementById('moduleSelect');
const moduleStatusSelect = document.getElementById('moduleStatusSelect');
const toastContainer = document.getElementById('toastContainer');
const progressChartCanvas = document.getElementById('studentProgressChart');
const progressChartEmpty = document.getElementById('studentProgressEmptyState');
const notificationsList = document.getElementById('notificationsList');
const notificationCount = document.getElementById('notificationCount');
const skillProgressBar = document.getElementById('skillProgressBar');
const skillProgressLabel = document.getElementById('skillProgressLabel');
const cancelSkillEditBtn = document.getElementById('cancelSkillEditBtn');
const saveSkillBtn = document.getElementById('saveSkillBtn');

let progressChart = null;

const state = {
  studentSession: null,
  profile: null,
  readinessStage: null,
  roadmaps: [],
  modules: [],
  notifications: [],
  editingSkill: null,
};

async function fetchJSON(pathname, options = {}) {
  const response = await fetch(`${API_BASE}${pathname}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${response.status})`);
  }
  return response.json();
}

function getModuleStatusCounts(modules = []) {
  return modules.reduce(
    (counts, module) => {
      const status = module.status?.toLowerCase?.() || '';
      if (status === 'completed') counts.completed += 1;
      else if (status === 'in-progress') counts.inProgress += 1;
      else counts.pending += 1;
      return counts;
    },
    { completed: 0, inProgress: 0, pending: 0 },
  );
}

function renderProgressSnapshot(profile) {
  if (!progressChartCanvas || typeof Chart === 'undefined') return;
  const modules = profile.modulesProgress || [];
  const counts = getModuleStatusCounts(modules);
  const labels = ['Completed', 'In-progress', 'Pending'];
  const data = [counts.completed, counts.inProgress, counts.pending];
  const total = data.reduce((sum, value) => sum + value, 0);
  if (progressChart) {
    progressChart.destroy();
    progressChart = null;
  }
  if (!total) {
    progressChartCanvas.classList.add('d-none');
    progressChartEmpty?.classList.remove('d-none');
    return;
  }
  progressChartEmpty?.classList.add('d-none');
  progressChartCanvas.classList.remove('d-none');
  progressChart = new Chart(progressChartCanvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: ['#4ade80', '#fbbf24', '#60a5fa'],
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

function statusBadgeClass(status) {
  switch (status) {
    case 'completed':
      return 'text-bg-success';
    case 'in-progress':
      return 'text-bg-warning';
    default:
      return 'text-bg-secondary';
  }
}

function populateModuleSelect(modules = []) {
  if (!moduleSelect) return;
  moduleSelect.innerHTML = '<option value="">Select module</option>';
  modules.forEach((module) => {
    const option = document.createElement('option');
    option.value = module.id;
    option.textContent = module.title;
    moduleSelect.appendChild(option);
  });
}

function renderModuleProgress(profile) {
  if (!moduleProgressList) return;
  const modules = state.modules || [];
  if (!modules.length) {
    moduleProgressList.innerHTML = '<p class="text-light-emphasis mb-0">No modules mapped for your year yet.</p>';
    populateModuleSelect([]);
    return;
  }
  const progressMap = new Map((profile.modulesProgress || []).map((entry) => [entry.moduleId, entry]));
  moduleProgressList.innerHTML = modules
    .map((module) => {
      const progress = progressMap.get(module.id);
      const status = progress?.status || 'pending';
      return `
        <div class="d-flex justify-content-between align-items-start border-bottom border-secondary-subtle py-2">
          <div>
            <strong>${module.title}</strong>
            <div class="small text-light-emphasis">${module.category} · Year ${module.year}</div>
          </div>
          <span class="badge ${statusBadgeClass(status)} text-capitalize">${status.replace('-', ' ')}</span>
        </div>`;
    })
    .join('');
  populateModuleSelect(modules);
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
  state.studentSession = session;
  localStorage.setItem('careercompass-student-session', JSON.stringify(session));
}

function restoreSession() {
  const stored = localStorage.getItem('careercompass-student-session');
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored);
    state.studentSession = parsed;
    return parsed;
  } catch (error) {
    console.warn('Failed to parse session', error);
    return null;
  }
}

function clearSession() {
  localStorage.removeItem('careercompass-student-session');
  state.studentSession = null;
}

function renderProfile(profile) {
  profileCard.innerHTML = `
    <div class="d-flex justify-content-between align-items-start">
      <div>
        <p class="text-light-emphasis mb-1">${profile.email}</p>
        <h3>${profile.name}</h3>
      </div>
      <span class="badge text-bg-info">Year ${profile.year}</span>
    </div>
    <div class="mt-4">
      <div class="d-flex justify-content-between"><span>Department</span><strong>${profile.department}</strong></div>
      <div class="d-flex justify-content-between"><span>Target Role</span><strong>${
        profile.placementPlan?.targetRole || '—'
      }</strong></div>
      <div class="d-flex justify-content-between"><span>Readiness</span><strong>${Math.round(
        (profile.readinessScore || 0) * 100,
      )}%</strong></div>
    </div>
  `;
}

function renderReadiness(profile, readinessStage) {
  const completed = profile.modulesProgress.filter((m) => m.status === 'completed').length;
  const inProgress = profile.modulesProgress.filter((m) => m.status === 'in-progress').length;
  const total = profile.modulesProgress.length;
  readinessCard.innerHTML = `
    <h4 class="h5">Journey Overview</h4>
    <p class="text-light-emphasis">${readinessStage?.label || 'Stage not mapped'}</p>
    <div class="progress mb-2" role="progressbar">
      <div class="progress-bar" style="width: ${total ? (completed / total) * 100 : 0}%"></div>
    </div>
    <div class="d-flex justify-content-between small text-light-emphasis">
      <span>${completed} completed</span>
      <span>${inProgress} in-progress</span>
      <span>${total} total</span>
    </div>
    <div class="mt-3">
      <h6 class="text-uppercase small">Next Action</h6>
      <p>${profile.placementPlan?.nextAction || 'Align with coordinator for next steps.'}</p>
    </div>
  `;
}

function renderSkills(skillMatrix = []) {
  renderSkillProgress(skillMatrix);
  if (!skillMatrix.length) {
    skillList.innerHTML = '<p class="text-light-emphasis">No skills logged yet.</p>';
    skillsCount.textContent = '0';
    return;
  }
  skillList.innerHTML = skillMatrix
    .map(
      (skill) => `
        <div class="skill-row d-flex justify-content-between align-items-center border-bottom border-secondary-subtle py-2">
          <div>
            <strong>${skill.name}</strong>
            <div class="small text-light-emphasis">${skill.level}</div>
          </div>
          <button type="button" class="btn btn-sm btn-outline-light edit-skill-btn" data-skill="${skill.name}">Edit</button>
        </div>`,
    )
    .join('');
  skillsCount.textContent = skillMatrix.length;
}

function renderLearningLog(entries = []) {
  if (!entries.length) {
    learningLogList.innerHTML = '<p class="text-light-emphasis">No learning entries yet.</p>';
    logCount.textContent = '0 entries';
    return;
  }
  learningLogList.innerHTML = entries
    .map(
      (entry) => `
        <div class="timeline-entry">
          <div class="d-flex justify-content-between">
            <strong>${entry.topic}</strong>
            <small>${new Date(entry.createdAt).toLocaleDateString()}</small>
          </div>
          <p class="text-light-emphasis mb-0">${entry.description || ''}</p>
        </div>`,
    )
    .join('');
  logCount.textContent = `${entries.length} entries`;
}

function levelToScore(level) {
  const key = level?.toLowerCase?.() || '';
  if (key === 'advanced') return 100;
  if (key === 'intermediate') return 66;
  if (key === 'beginner') return 33;
  return 0;
}

function computeSkillProgress(skillMatrix = []) {
  if (!skillMatrix.length) {
    return { percent: 0, label: 'No skills yet', hasSkills: false };
  }
  const average =
    skillMatrix.reduce((sum, skill) => sum + levelToScore(skill.level), 0) / Math.max(skillMatrix.length, 1);
  const percent = Math.round(average);
  let label = 'Beginner';
  if (percent >= 80) label = 'Advanced';
  else if (percent >= 50) label = 'Intermediate';
  return { percent, label, hasSkills: true };
}

function renderSkillProgress(skillMatrix = []) {
  if (!skillProgressBar || !skillProgressLabel) return;
  const { percent, label, hasSkills } = computeSkillProgress(skillMatrix);
  skillProgressBar.style.width = `${percent}%`;
  skillProgressBar.setAttribute('aria-valuenow', percent);
  skillProgressBar.classList.remove('bg-success', 'bg-info', 'bg-warning', 'bg-secondary');
  if (!hasSkills) {
    skillProgressBar.classList.add('bg-secondary');
  } else if (percent >= 80) {
    skillProgressBar.classList.add('bg-success');
  } else if (percent >= 50) {
    skillProgressBar.classList.add('bg-info');
  } else {
    skillProgressBar.classList.add('bg-warning');
  }
  skillProgressLabel.textContent = hasSkills ? `${label} · ${percent}%` : '—';
}

function enterSkillEditMode(skill) {
  if (!addSkillForm) return;
  state.editingSkill = skill.name;
  addSkillForm.elements.name.value = skill.name;
  addSkillForm.elements.name.setAttribute('readonly', 'readonly');
  addSkillForm.elements.level.value = skill.level || 'Beginner';
  saveSkillBtn && (saveSkillBtn.textContent = 'Update Skill');
  cancelSkillEditBtn?.classList.remove('d-none');
}

function resetSkillFormState() {
  if (!addSkillForm) return;
  state.editingSkill = null;
  addSkillForm.reset();
  addSkillForm.elements.name?.removeAttribute('readonly');
  saveSkillBtn && (saveSkillBtn.textContent = 'Add Skill');
  cancelSkillEditBtn?.classList.add('d-none');
}

function notificationBadgeClass(category = 'general') {
  switch (category) {
    case 'skills':
      return 'text-bg-info';
    case 'alert':
      return 'text-bg-danger';
    case 'roadmap':
      return 'text-bg-warning';
    default:
      return 'text-bg-secondary';
  }
}

function renderNotifications(notifications = []) {
  if (!notificationsList || !notificationCount) return;
  if (!notifications.length) {
    notificationsList.innerHTML = '<p class="text-light-emphasis mb-0">No notifications yet.</p>';
    notificationCount.textContent = '0';
    return;
  }
  notificationCount.textContent = notifications.length;
  notificationsList.innerHTML = notifications
    .map(
      (notification) => `
        <div class="border-bottom border-secondary-subtle py-2">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <strong>${notification.title}</strong>
            <span class="badge ${notificationBadgeClass(notification.category)} text-uppercase small">${notification.category}</span>
          </div>
          <p class="mb-1">${notification.message}</p>
          <small class="text-light-emphasis">${new Date(notification.createdAt).toLocaleString()}</small>
        </div>`,
    )
    .join('');
}

function populateRoadmapSelector(selectedId) {
  roadmapSelector.innerHTML = '<option value="">Select role-based roadmap</option>';
  state.roadmaps.forEach((roadmap) => {
    const option = document.createElement('option');
    option.value = roadmap.id;
    option.textContent = roadmap.title;
    if (roadmap.id === selectedId) option.selected = true;
    roadmapSelector.appendChild(option);
  });
}

function renderRoadmapSummary(roadmap) {
  if (!roadmap) {
    roadmapSummary.innerHTML = '<p class="text-light-emphasis">Select a roadmap to view details.</p>';
    return;
  }
  roadmapSummary.innerHTML = `
    <h5>${roadmap.title}</h5>
    <p>${roadmap.description}</p>
    <h6>Core skills</h6>
    <div class="d-flex flex-wrap gap-2 mb-3">
      ${roadmap.coreSkills.map((skill) => `<span class="skill-chip">${skill}</span>`).join('')}
    </div>
    <h6>Milestones</h6>
    <ul>
      ${roadmap.milestones.map((step) => `<li>${step}</li>`).join('')}
    </ul>
  `;
}

function renderNextActions(profile, readinessStage, roadmap) {
  const items = new Set();
  if (profile.placementPlan?.nextAction) items.add(profile.placementPlan.nextAction);
  readinessStage?.recommendedActions?.forEach((action) => items.add(action));
  roadmap?.milestones?.forEach((action) => items.add(action));
  if (!items.size) {
    nextActionsCard.innerHTML = '<p class="text-light-emphasis">No action recommendations yet.</p>';
    return;
  }
  nextActionsCard.innerHTML = `
    <h4 class="h5">Suggested Actions</h4>
    <ul class="card-list">
      ${Array.from(items)
        .map((item) => `<li>${item}</li>`)
        .join('')}
    </ul>
  `;
}

async function loadRoadmaps() {
  if (state.roadmaps.length) return state.roadmaps;
  const roadmaps = await fetchJSON('/api/roadmaps');
  state.roadmaps = roadmaps;
  return roadmaps;
}

async function loadModules(year) {
  if (!year) return [];
  const modules = await fetchJSON(`/api/modules?year=${year}`);
  state.modules = modules;
  return modules;
}

async function loadStudentProfile(studentId) {
  const profile = await fetchJSON(`/api/students/${studentId}`);
  state.profile = profile;
  return profile;
}

async function loadReadinessStage(year) {
  try {
    const stage = await fetchJSON(`/api/readiness/year/${year}`);
    state.readinessStage = stage;
    return stage;
  } catch (error) {
    console.warn('Stage not defined for year', error.message);
    state.readinessStage = null;
    return null;
  }
}

async function loadNotifications(studentId) {
  if (!studentId) return [];
  const query = new URLSearchParams({ audience: 'students', target: studentId }).toString();
  const notifications = await fetchJSON(`/api/notifications?${query}`);
  state.notifications = notifications;
  return notifications;
}

async function refreshView() {
  const { studentSession } = state;
  if (!studentSession) return;
  setStatus('Loading data…', 'info');
  const [profile, stage, roadmaps, modules, notifications] = await Promise.all([
    loadStudentProfile(studentSession.id),
    loadReadinessStage(studentSession.year),
    loadRoadmaps(),
    loadModules(studentSession.year),
    loadNotifications(studentSession.id),
  ]);
  renderProfile(profile);
  renderReadiness(profile, stage);
  renderSkills(profile.skillMatrix || []);
  renderLearningLog(profile.learningLog || []);
  renderProgressSnapshot(profile);
  renderModuleProgress(profile);
  populateRoadmapSelector(profile.selectedRoadmapId || '');
  const currentRoadmap = roadmaps.find((roadmap) => roadmap.id === profile.selectedRoadmapId);
  renderRoadmapSummary(currentRoadmap);
  renderNextActions(profile, stage, currentRoadmap);
  renderNotifications(notifications || []);
  if (state.editingSkill) {
    const skillExists = (profile.skillMatrix || []).some(
      (skill) => skill.name?.toLowerCase() === state.editingSkill?.toLowerCase(),
    );
    if (!skillExists) {
      resetSkillFormState();
    }
  }
  loginSection.classList.add('d-none');
  dashboardSection.classList.remove('d-none');
  logoutBtn.classList.remove('d-none');
  setStatus('Connected', 'success');
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const payload = {
    username: formData.get('username'),
    usn: formData.get('usn'),
  };
  try {
    setStatus('Authenticating…', 'info');
    const session = await fetchJSON('/api/auth/student', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    persistSession(session);
    await refreshView();
    showToast('Login successful. Welcome aboard!', 'success');
  } catch (error) {
    setStatus('Login failed', 'danger');
    showToast(error.message, 'danger');
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(registerForm);
  const payload = Object.fromEntries(formData.entries());
  try {
    setStatus('Creating profile…', 'info');
    const session = await fetchJSON('/api/students/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    registerForm.reset();
    persistSession(session);
    await refreshView();
    showToast('Welcome! Your dashboard is ready.', 'success');
  } catch (error) {
    setStatus('Registration failed', 'danger');
    showToast(error.message, 'danger');
  }
});

logoutBtn.addEventListener('click', () => {
  clearSession();
  state.profile = null;
  state.readinessStage = null;
  profileCard.innerHTML = '';
  readinessCard.innerHTML = '';
  skillList.innerHTML = '';
  learningLogList.innerHTML = '';
  roadmapSummary.innerHTML = '';
  nextActionsCard.innerHTML = '';
  resetSkillFormState();
  renderSkillProgress([]);
  loginSection.classList.remove('d-none');
  dashboardSection.classList.add('d-none');
  logoutBtn.classList.add('d-none');
  setStatus('Logged out', 'secondary');
});

addSkillForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.studentSession) return;
  const formData = new FormData(addSkillForm);
  const payload = { name: formData.get('name'), level: formData.get('level') };
  const isEditing = Boolean(state.editingSkill);
  const method = isEditing ? 'PATCH' : 'POST';
  const endpoint = isEditing
    ? `/api/students/${state.studentSession.id}/skills`
    : `/api/students/${state.studentSession.id}/skills`;
  try {
    await fetchJSON(endpoint, {
      method,
      body: JSON.stringify(payload),
    });
    resetSkillFormState();
    await refreshView();
    showToast(isEditing ? 'Skill updated.' : 'Skill added to your inventory.', 'success');
  } catch (error) {
    showToast(error.message, 'danger');
  }
});

learningLogForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.studentSession) return;
  const formData = new FormData(learningLogForm);
  const payload = {
    topic: formData.get('topic'),
    description: formData.get('description'),
  };
  try {
    await fetchJSON(`/api/students/${state.studentSession.id}/learning-log`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    learningLogForm.reset();
    await refreshView();
    showToast('Learning entry saved.', 'success');
  } catch (error) {
    showToast(error.message, 'danger');
  }
});

roadmapSelector.addEventListener('change', async (event) => {
  if (!state.studentSession) return;
  const roadmapId = event.target.value;
  try {
    await fetchJSON(`/api/students/${state.studentSession.id}/roadmap`, {
      method: 'PATCH',
      body: JSON.stringify({ roadmapId }),
    });
    await refreshView();
    showToast('Roadmap selection updated.', 'success');
  } catch (error) {
    showToast(error.message, 'danger');
  }
});

skillList?.addEventListener('click', (event) => {
  const button = event.target.closest('.edit-skill-btn');
  if (!button || !state.profile) return;
  const skillName = button.dataset.skill;
  const skill = state.profile.skillMatrix?.find((entry) => entry.name === skillName);
  if (skill) {
    enterSkillEditMode(skill);
  }
});

cancelSkillEditBtn?.addEventListener('click', () => {
  resetSkillFormState();
});

if (moduleSelect && moduleStatusSelect) {
  moduleSelect.addEventListener('change', () => {
    const moduleId = moduleSelect.value;
    const progressEntry = state.profile?.modulesProgress?.find((entry) => entry.moduleId === moduleId);
    moduleStatusSelect.value = progressEntry?.status || 'in-progress';
  });
}

if (moduleProgressForm) {
  moduleProgressForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!state.studentSession) return;
    const formData = new FormData(moduleProgressForm);
    const moduleId = formData.get('moduleId');
    const status = formData.get('status');
    if (!moduleId || !status) {
      showToast('Pick a module and status to update progress.', 'warning');
      return;
    }
    try {
      await fetchJSON(`/api/students/${state.studentSession.id}/modules/${moduleId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await refreshView();
      showToast('Module progress updated.', 'success');
    } catch (error) {
      showToast(error.message, 'danger');
    }
  });
}

async function init() {
  const session = restoreSession();
  if (addSkillForm) {
    resetSkillFormState();
  }
  if (session) {
    await refreshView();
  }
}

init();
