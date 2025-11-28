import { listStudents } from './students.service.js';
import { listModules } from './modules.service.js';

function summarizeSkills(students) {
  const categories = { foundation: {}, technical: {}, soft: {} };
  students.forEach((student) => {
    Object.entries(student.skills || {}).forEach(([category, skillList]) => {
      skillList.forEach((skill) => {
        categories[category][skill] = (categories[category][skill] || 0) + 1;
      });
    });
  });
  return Object.entries(categories).map(([category, skills]) => ({
    category,
    skills: Object.entries(skills)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
  }));
}

function summarizeModuleCompletion(students, modules) {
  return modules.map((module) => {
    const participants = students.filter((student) =>
      student.modulesProgress.some((progress) => progress.moduleId === module.id),
    );
    const completed = participants.filter((student) =>
      student.modulesProgress.some((progress) => progress.moduleId === module.id && progress.status === 'completed'),
    );
    return {
      moduleId: module.id,
      title: module.title,
      year: module.year,
      completionRate: participants.length ? completed.length / participants.length : 0,
    };
  });
}

export async function getAnalytics(filters = {}) {
  const [students, modules] = await Promise.all([listStudents(filters), listModules({})]);

  const totals = {
    students: students.length,
    averageReadiness:
      students.reduce((sum, student) => sum + (student.readinessScore || 0), 0) / (students.length || 1),
    highPerformers: students.filter((student) => student.readinessScore >= 0.8).length,
    atRisk: students.filter((student) => student.readinessScore < 0.5).length,
  };

  const studentsByYear = students.reduce((acc, student) => {
    acc[student.year] = acc[student.year] || [];
    acc[student.year].push(student);
    return acc;
  }, {});

  const readinessTrend = Object.entries(studentsByYear).map(([year, cohort]) => ({
    year: Number(year),
    cohortSize: cohort.length,
    averageReadiness:
      cohort.reduce((sum, student) => sum + (student.readinessScore || 0), 0) / (cohort.length || 1),
    atRisk: cohort.filter((student) => student.readinessScore < 0.5).length,
    highPerformers: cohort.filter((student) => student.readinessScore >= 0.8).length,
  }));

  return {
    filters,
    totals,
    readinessTrend,
    skillCoverage: summarizeSkills(students),
    moduleCompletion: summarizeModuleCompletion(students, modules),
  };
}

export async function getYearAnalytics(year) {
  const yearNumber = Number(year);
  const [students, modules] = await Promise.all([
    listStudents({ year: yearNumber }),
    listModules({ year: yearNumber }),
  ]);

  const readiness = {
    year: yearNumber,
    cohortSize: students.length,
    averageReadiness:
      students.reduce((sum, student) => sum + (student.readinessScore || 0), 0) / (students.length || 1),
    atRisk: students.filter((student) => student.readinessScore < 0.5).length,
    highPerformers: students.filter((student) => student.readinessScore >= 0.8).length,
  };

  return {
    year: yearNumber,
    totals: {
      students: students.length,
      averageCGPA:
        students.reduce((sum, student) => sum + (student.academics?.cgpa || 0), 0) / (students.length || 1),
    },
    readiness,
    skillCoverage: summarizeSkills(students),
    moduleCompletion: summarizeModuleCompletion(students, modules),
  };
}
