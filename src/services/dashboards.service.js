import { listStudents, getStudentProfile } from './students.service.js';
import { listModules } from './modules.service.js';
import { readJSON } from '../utils/jsonDb.js';

const READINESS_FILE = 'readiness.json';

const STAGE_BY_YEAR = {
  1: 'stage-foundation',
  2: 'stage-aptitude',
  3: 'stage-technical',
  4: 'stage-readiness',
};

async function getReadinessStageForYear(year) {
  const readiness = await readJSON(READINESS_FILE);
  const stageId = STAGE_BY_YEAR[year];
  return readiness.find((stage) => stage.id === stageId) || null;
}

function summarizeProgress(modulesProgress = []) {
  const summary = { completed: 0, inProgress: 0, pending: 0 };
  modulesProgress.forEach((entry) => {
    if (entry.status === 'completed') summary.completed += 1;
    else if (entry.status === 'in-progress') summary.inProgress += 1;
    else summary.pending += 1;
  });
  return summary;
}

export async function getStudentDashboard(studentId) {
  const profile = await getStudentProfile(studentId);
  const [modules, stage] = await Promise.all([
    listModules({ year: profile.year }),
    getReadinessStageForYear(profile.year),
  ]);

  const moduleSummary = summarizeProgress(profile.modulesProgress);
  const completedIds = new Set(
    profile.modulesProgress.filter((entry) => entry.status === 'completed').map((entry) => entry.moduleId),
  );
  const recommendedModules = modules
    .filter((module) => !completedIds.has(module.id))
    .map((module) => ({ id: module.id, title: module.title, focusAreas: module.focusAreas }));

  return {
    profile: {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      year: profile.year,
      department: profile.department,
      readinessScore: profile.readinessScore,
    },
    academics: profile.academics,
    skills: profile.skills,
    placementPlan: profile.placementPlan,
    progress: {
      ...moduleSummary,
      totalModules: profile.modulesProgress.length,
      readinessStage: stage,
      detailed: profile.detailedProgress,
    },
    recommendedModules,
    actionItems: [profile.placementPlan.nextAction, ...(stage?.recommendedActions || [])].filter(Boolean),
  };
}

export async function getCoordinatorDashboard(filters = {}) {
  const [students, modules, readiness] = await Promise.all([
    listStudents(filters),
    listModules({}),
    readJSON(READINESS_FILE),
  ]);

  const totals = {
    students: students.length,
    averageReadiness:
      students.reduce((sum, student) => sum + (student.readinessScore || 0), 0) / (students.length || 1),
    backlogRisk: students.filter((student) => student.academics.backlogs > 0).length,
  };

  const stageDistribution = readiness.map((stage) => ({
    stage: stage.stage,
    label: stage.label,
    count: students.filter((student) => STAGE_BY_YEAR[student.year] === stage.id).length,
  }));

  const moduleCoverage = modules.map((module) => {
    const participants = students.filter((student) =>
      student.modulesProgress.some((progress) => progress.moduleId === module.id),
    );
    const completed = participants.filter((student) =>
      student.modulesProgress.some((progress) => progress.moduleId === module.id && progress.status === 'completed'),
    );
    return {
      moduleId: module.id,
      title: module.title,
      completionRate: participants.length ? completed.length / participants.length : 0,
    };
  });

  const riskStudents = students
    .filter((student) => student.readinessScore < 0.5 || student.academics.backlogs > 0)
    .map((student) => ({
      id: student.id,
      name: student.name,
      readinessScore: student.readinessScore,
      backlogs: student.academics.backlogs,
      year: student.year,
      nextAction: student.placementPlan.nextAction,
    }));

  return {
    filters,
    totals,
    stageDistribution,
    moduleCoverage,
    riskStudents,
  };
}
