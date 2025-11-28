import { readJSON, writeJSON } from '../utils/jsonDb.js';
import { createNotification } from './notifications.service.js';

const STUDENTS_FILE = 'students.json';
const MODULES_FILE = 'modules.json';

async function getAllStudents() {
  return readJSON(STUDENTS_FILE);
}

export async function findStudentByCredentials({ username, usn }) {
  if (!username || !usn) return null;
  const normalizedUsername = username.trim().toLowerCase();
  const normalizedUsn = usn.trim().toUpperCase();
  const students = await getAllStudents();
  return students.find(
    (student) =>
      student.username?.trim().toLowerCase() === normalizedUsername &&
      student.usn?.trim().toUpperCase() === normalizedUsn,
  );
}

export async function registerStudent(payload) {
  const requiredFields = ['username', 'usn', 'name', 'email', 'year', 'department'];
  requiredFields.forEach((field) => {
    if (!payload[field]) {
      throw new Error(`${field} is required`);
    }
  });

  const students = await getAllStudents();
  const usernameExists = students.some(
    (student) => student.username?.trim().toLowerCase() === payload.username.trim().toLowerCase(),
  );
  if (usernameExists) {
    throw new Error('Username already registered');
  }
  const usnExists = students.some(
    (student) => student.usn?.trim().toUpperCase() === payload.usn.trim().toUpperCase(),
  );
  if (usnExists) {
    throw new Error('USN already registered');
  }

  const newId = `stu-${String(students.length + 1).padStart(3, '0')}`;
  const newStudent = {
    id: newId,
    username: payload.username.trim(),
    usn: payload.usn.trim().toUpperCase(),
    name: payload.name.trim(),
    email: payload.email.trim(),
    year: Number(payload.year),
    department: payload.department.trim(),
    academics: {
      cgpa: payload.cgpa ? Number(payload.cgpa) : 0,
      attendance: payload.attendance ? Number(payload.attendance) : 0,
      backlogs: payload.backlogs ? Number(payload.backlogs) : 0,
    },
    skills: { foundation: [], technical: [], soft: [] },
    skillMatrix: [],
    modulesProgress: [],
    placementPlan: {
      targetRole: payload.targetRole || '',
      interests: payload.interests || [],
      nextAction: payload.nextAction || '',
    },
    learningLog: [],
    readinessScore: 0,
    selectedRoadmapId: null,
  };

  students.push(newStudent);
  await saveStudents(students);
  return newStudent;
}

export async function addStudentSkill(studentId, skill) {
  const students = await getAllStudents();
  const idx = students.findIndex((student) => student.id === studentId);
  if (idx === -1) {
    throw new Error('Student not found');
  }
  if (!skill?.name || !skill?.level) {
    throw new Error('Skill name and level are required');
  }
  const currentMatrix = Array.isArray(students[idx].skillMatrix) ? students[idx].skillMatrix : [];
  const normalizedName = skill.name.trim();
  const normalizedKey = normalizedName.toLowerCase();
  const existingIdx = currentMatrix.findIndex((entry) => entry.name?.trim().toLowerCase() === normalizedKey);
  const entry = { name: normalizedName, level: skill.level.trim() };
  if (existingIdx >= 0) {
    currentMatrix[existingIdx] = { ...currentMatrix[existingIdx], ...entry };
  } else {
    currentMatrix.push(entry);
  }
  students[idx].skillMatrix = currentMatrix;
  await saveStudents(students);
  return students[idx];
}

export async function replaceStudentSkills(studentId, skills = []) {
  const students = await getAllStudents();
  const idx = students.findIndex((student) => student.id === studentId);
  if (idx === -1) {
    throw new Error('Student not found');
  }
  students[idx].skillMatrix = skills;
  await saveStudents(students);
  return students[idx];
}

export async function updateStudentSkill(studentId, skill = {}) {
  const students = await getAllStudents();
  const idx = students.findIndex((student) => student.id === studentId);
  if (idx === -1) {
    throw new Error('Student not found');
  }
  const name = skill.name?.trim();
  const level = skill.level?.trim();
  if (!name || !level) {
    throw new Error('Skill name and level are required');
  }
  const currentMatrix = Array.isArray(students[idx].skillMatrix) ? students[idx].skillMatrix : [];
  const entryIdx = currentMatrix.findIndex((entry) => entry.name?.trim().toLowerCase() === name.toLowerCase());
  if (entryIdx === -1) {
    currentMatrix.push({ name, level });
  } else {
    currentMatrix[entryIdx] = { ...currentMatrix[entryIdx], name, level };
  }
  students[idx].skillMatrix = currentMatrix;
  await saveStudents(students);
  return students[idx];
}

export async function assignSkillToAllStudents(skill = {}, options = {}) {
  const name = skill.name?.trim();
  const level = skill.level?.trim();
  if (!name || !level) {
    throw new Error('Skill name and level are required');
  }

  const students = await getAllStudents();
  let updatedCount = 0;
  const normalizedName = name.toLowerCase();

  students.forEach((student, index) => {
    const matrix = Array.isArray(student.skillMatrix) ? [...student.skillMatrix] : [];
    const existingIdx = matrix.findIndex((entry) => entry.name?.toLowerCase() === normalizedName);
    const updatedSkill = { name: name.trim(), level };
    let changed = false;

    if (existingIdx >= 0) {
      if (matrix[existingIdx].level !== level) {
        matrix[existingIdx] = { ...matrix[existingIdx], level };
        changed = true;
      }
    } else {
      matrix.push(updatedSkill);
      changed = true;
    }

    if (changed) {
      updatedCount += 1;
      students[index].skillMatrix = matrix;
    }
  });

  if (updatedCount) {
    await saveStudents(students);
  }

  if (options.notifyAll) {
    await createNotification({
      title: options.notificationTitle || `New skill assigned: ${name}`,
      message: options.notificationMessage || `Coordinators added ${name} (${level}) to your Skills Inventory.`,
      audience: 'students',
      targets: [],
      category: 'skills',
      severity: 'info',
    });
  }

  return { totalStudents: students.length, affectedStudents: updatedCount };
}

export async function updateStudentRoadmap(studentId, roadmapId) {
  const students = await getAllStudents();
  const idx = students.findIndex((student) => student.id === studentId);
  if (idx === -1) {
    throw new Error('Student not found');
  }
  students[idx].selectedRoadmapId = roadmapId || null;
  await saveStudents(students);
  return students[idx];
}

export async function addLearningLogEntry(studentId, entry) {
  const students = await getAllStudents();
  const idx = students.findIndex((student) => student.id === studentId);
  if (idx === -1) {
    throw new Error('Student not found');
  }
  if (!entry?.topic) {
    throw new Error('Topic is required');
  }
  const logEntry = {
    id: `log-${Date.now()}`,
    topic: entry.topic,
    description: entry.description || '',
    createdAt: new Date().toISOString(),
  };
  const currentLog = Array.isArray(students[idx].learningLog) ? students[idx].learningLog : [];
  currentLog.unshift(logEntry);
  students[idx].learningLog = currentLog;
  await saveStudents(students);
  return students[idx];
}

export async function updatePlacementPlan(studentId, payload = {}) {
  const students = await getAllStudents();
  const idx = students.findIndex((student) => student.id === studentId);
  if (idx === -1) {
    throw new Error('Student not found');
  }
  students[idx].placementPlan = {
    ...students[idx].placementPlan,
    ...payload,
  };
  await saveStudents(students);
  return students[idx];
}

async function findStudentById(studentId) {
  const students = await getAllStudents();
  return students.find((student) => student.id === studentId);
}

async function saveStudents(students) {
  await writeJSON(STUDENTS_FILE, students);
}

export async function listStudents({ year, department } = {}) {
  const students = await getAllStudents();
  return students.filter((student) => {
    if (year && student.year !== Number(year)) return false;
    if (department && student.department !== department) return false;
    return true;
  });
}

export async function getStudentProfile(studentId) {
  const student = await findStudentById(studentId);
  if (!student) {
    throw new Error('Student not found');
  }
  const modules = await readJSON(MODULES_FILE);
  const detailedProgress = student.modulesProgress.map((progress) => ({
    ...progress,
    module: modules.find((module) => module.id === progress.moduleId) || null,
  }));
  return { ...student, detailedProgress };
}

export async function updateAcademicProfile(studentId, updates) {
  const students = await getAllStudents();
  const idx = students.findIndex((student) => student.id === studentId);
  if (idx === -1) {
    throw new Error('Student not found');
  }
  students[idx].academics = {
    ...students[idx].academics,
    ...updates,
  };
  await saveStudents(students);
  return students[idx];
}

export async function updateModuleProgress(studentId, moduleId, payload) {
  const students = await getAllStudents();
  const idx = students.findIndex((student) => student.id === studentId);
  if (idx === -1) {
    throw new Error('Student not found');
  }
  const existing = students[idx].modulesProgress.find((entry) => entry.moduleId === moduleId);
  if (existing) {
    Object.assign(existing, payload, { lastUpdated: new Date().toISOString().split('T')[0] });
  } else {
    students[idx].modulesProgress.push({
      moduleId,
      status: payload.status || 'in-progress',
      score: payload.score ?? null,
      lastUpdated: new Date().toISOString().split('T')[0],
    });
  }
  await saveStudents(students);
  return students[idx];
}

export async function getStudentProgress(studentId) {
  const student = await findStudentById(studentId);
  if (!student) {
    throw new Error('Student not found');
  }
  const completed = student.modulesProgress.filter((entry) => entry.status === 'completed');
  const inProgress = student.modulesProgress.filter((entry) => entry.status === 'in-progress');
  return {
    studentId,
    totalModules: student.modulesProgress.length,
    completedCount: completed.length,
    inProgressCount: inProgress.length,
    readinessScore: student.readinessScore,
    placementPlan: student.placementPlan,
  };
}
