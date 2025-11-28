import { readJSON, writeJSON } from '../utils/jsonDb.js';

const ROADMAPS_FILE = 'roadmaps.json';

export async function listRoadmaps() {
  return readJSON(ROADMAPS_FILE);
}

export async function getRoadmapById(roadmapId) {
  const roadmaps = await listRoadmaps();
  return roadmaps.find((roadmap) => roadmap.id === roadmapId) || null;
}

function slugifyTitle(title = '') {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .substring(0, 48);
}

function ensureArray(input, { delimiter = ',', numeric = false } = {}) {
  if (!input) return [];
  const source = Array.isArray(input) ? input : String(input).split(delimiter);
  return source
    .map((value) => (numeric ? Number(value) : String(value).trim()))
    .filter((value) => (numeric ? Number.isFinite(value) && value > 0 : Boolean(value)))
    .map((value) => (numeric ? Number(value) : value));
}

export async function addRoadmap(payload = {}) {
  const requiredFields = ['title', 'description'];
  requiredFields.forEach((field) => {
    if (!payload[field]) {
      throw new Error(`${field} is required`);
    }
  });

  const roadmaps = await listRoadmaps();
  const baseId = payload.id?.trim() || slugifyTitle(payload.title) || `roadmap-${Date.now()}`;
  let uniqueId = baseId.startsWith('role-') ? baseId : `role-${baseId}`;
  let counter = 1;
  while (roadmaps.some((roadmap) => roadmap.id === uniqueId)) {
    counter += 1;
    uniqueId = `${baseId}-${counter}`;
  }

  const targetYears = ensureArray(payload.targetYears, { numeric: true });
  const coreSkills = ensureArray(payload.coreSkills);
  const milestones = ensureArray(payload.milestones, { delimiter: /\r?\n|,/ });
  const recommendedModules = ensureArray(payload.recommendedModules);

  const newRoadmap = {
    id: uniqueId,
    title: payload.title.trim(),
    description: payload.description.trim(),
    targetYears: targetYears.length ? targetYears : [1, 2, 3, 4],
    coreSkills,
    recommendedModules,
    milestones,
    resources: payload.resources || [],
  };

  roadmaps.push(newRoadmap);
  await writeJSON(ROADMAPS_FILE, roadmaps);
  return newRoadmap;
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

export async function updateRoadmap(roadmapId, payload = {}) {
  if (!roadmapId) {
    throw new Error('Roadmap ID is required');
  }

  const roadmaps = await listRoadmaps();
  const idx = roadmaps.findIndex((roadmap) => roadmap.id === roadmapId);
  if (idx === -1) {
    throw new Error('Roadmap not found');
  }

  const current = roadmaps[idx];
  const updated = { ...current };

  if (payload.title?.trim()) {
    updated.title = payload.title.trim();
  }
  if (payload.description?.trim()) {
    updated.description = payload.description.trim();
  }

  if (hasOwn(payload, 'targetYears')) {
    const targetYears = ensureArray(payload.targetYears, { numeric: true });
    if (!targetYears.length) {
      throw new Error('At least one target year is required');
    }
    updated.targetYears = targetYears;
  }

  if (hasOwn(payload, 'coreSkills')) {
    updated.coreSkills = ensureArray(payload.coreSkills);
  }

  if (hasOwn(payload, 'recommendedModules')) {
    updated.recommendedModules = ensureArray(payload.recommendedModules);
  }

  if (hasOwn(payload, 'milestones')) {
    updated.milestones = ensureArray(payload.milestones, { delimiter: /\r?\n|,/ });
  }

  if (hasOwn(payload, 'resources')) {
    updated.resources = Array.isArray(payload.resources) ? payload.resources : current.resources;
  }

  roadmaps[idx] = updated;
  await writeJSON(ROADMAPS_FILE, roadmaps);
  return updated;
}
