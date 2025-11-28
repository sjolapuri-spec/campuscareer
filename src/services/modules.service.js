import { readJSON, writeJSON } from '../utils/jsonDb.js';

const MODULES_FILE = 'modules.json';

function normalizeYear(value) {
  if (value === undefined || value === null || value === '' || Number(value) === 0) return null;
  return Number(value);
}

function slugifyTitle(title = '') {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .substring(0, 48);
}

async function saveModules(modules) {
  await writeJSON(MODULES_FILE, modules);
}

export async function listModules({ year, category } = {}) {
  const modules = await readJSON(MODULES_FILE);
  return modules.filter((module) => {
    const isGlobal = module.year === null || module.year === undefined;
    if (year && !isGlobal && module.year !== Number(year)) return false;
    if (category && module.category !== category) return false;
    return true;
  });
}

export async function getModuleById(moduleId) {
  const modules = await readJSON(MODULES_FILE);
  return modules.find((module) => module.id === moduleId) || null;
}

export async function addModule(payload = {}) {
  const required = ['title', 'category', 'description'];
  required.forEach((field) => {
    if (!payload[field]) throw new Error(`${field} is required`);
  });

  const modules = await readJSON(MODULES_FILE);
  const baseId = payload.id?.trim() || slugifyTitle(payload.title) || `module-${Date.now()}`;
  let uniqueId = baseId.startsWith('mod-') ? baseId : `mod-${baseId}`;
  let counter = 1;
  while (modules.some((module) => module.id === uniqueId)) {
    counter += 1;
    uniqueId = `${baseId}-${counter}`;
  }

  const newModule = {
    id: uniqueId,
    year: normalizeYear(payload.year),
    category: payload.category.trim(),
    title: payload.title.trim(),
    description: payload.description.trim(),
    focusAreas: payload.focusAreas || [],
    outcomes: payload.outcomes || [],
    resources: payload.resources || [],
  };

  modules.push(newModule);
  await saveModules(modules);
  return newModule;
}

export async function updateModule(moduleId, updates = {}) {
  const modules = await readJSON(MODULES_FILE);
  const idx = modules.findIndex((module) => module.id === moduleId);
  if (idx === -1) throw new Error('Module not found');
  const next = { ...modules[idx] };
  if (updates.title) next.title = updates.title.trim();
  if (updates.description) next.description = updates.description.trim();
  if (updates.category) next.category = updates.category.trim();
  if (updates.year !== undefined) next.year = normalizeYear(updates.year);
  if (updates.focusAreas) next.focusAreas = updates.focusAreas;
  if (updates.outcomes) next.outcomes = updates.outcomes;
  if (updates.resources) next.resources = updates.resources;
  modules[idx] = next;
  await saveModules(modules);
  return modules[idx];
}
