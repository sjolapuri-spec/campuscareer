import { readJSON } from '../utils/jsonDb.js';

const READINESS_FILE = 'readiness.json';

export async function listReadinessStages() {
  return readJSON(READINESS_FILE);
}

export async function getReadinessStage(stageId) {
  const stages = await listReadinessStages();
  return stages.find((stage) => stage.id === stageId) || null;
}

export async function getStageByYear(year) {
  const mapping = {
    1: 'stage-foundation',
    2: 'stage-aptitude',
    3: 'stage-technical',
    4: 'stage-readiness',
  };
  const stageId = mapping[year];
  if (!stageId) return null;
  return getReadinessStage(stageId);
}
