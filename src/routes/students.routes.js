import { Router } from 'express';
import {
  listStudents,
  getStudentProfile,
  updateAcademicProfile,
  updateModuleProgress,
  getStudentProgress,
  findStudentByCredentials,
  addStudentSkill,
  replaceStudentSkills,
  updateStudentSkill,
  updateStudentRoadmap,
  addLearningLogEntry,
  updatePlacementPlan,
  registerStudent,
  assignSkillToAllStudents,
} from '../services/students.service.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const students = await listStudents(req.query);
    res.json(students);
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const student = await findStudentByCredentials(req.body);
    if (!student) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    res.json({
      id: student.id,
      name: student.name,
      username: student.username,
      usn: student.usn,
      year: student.year,
      department: student.department,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const student = await registerStudent(req.body);
    res.status(201).json({
      id: student.id,
      name: student.name,
      username: student.username,
      usn: student.usn,
      year: student.year,
      department: student.department,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:studentId', async (req, res, next) => {
  try {
    const student = await getStudentProfile(req.params.studentId);
    res.json(student);
  } catch (error) {
    next(error);
  }
});

router.get('/:studentId/progress', async (req, res, next) => {
  try {
    const progress = await getStudentProgress(req.params.studentId);
    res.json(progress);
  } catch (error) {
    next(error);
  }
});

router.patch('/:studentId/academics', async (req, res, next) => {
  try {
    const updated = await updateAcademicProfile(req.params.studentId, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.patch('/:studentId/modules/:moduleId', async (req, res, next) => {
  try {
    const updated = await updateModuleProgress(req.params.studentId, req.params.moduleId, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.post('/skills/broadcast', async (req, res, next) => {
  try {
    const { notifyAll, notificationTitle, notificationMessage, ...skill } = req.body;
    const summary = await assignSkillToAllStudents(skill, {
      notifyAll: notifyAll !== false,
      notificationTitle,
      notificationMessage,
    });
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
});

router.post('/:studentId/skills', async (req, res, next) => {
  try {
    const updated = await addStudentSkill(req.params.studentId, req.body);
    res.status(201).json(updated);
  } catch (error) {
    next(error);
  }
});

router.put('/:studentId/skills', async (req, res, next) => {
  try {
    const updated = await replaceStudentSkills(req.params.studentId, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.patch('/:studentId/skills', async (req, res, next) => {
  try {
    const updated = await updateStudentSkill(req.params.studentId, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.patch('/:studentId/roadmap', async (req, res, next) => {
  try {
    const updated = await updateStudentRoadmap(req.params.studentId, req.body.roadmapId);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.post('/:studentId/learning-log', async (req, res, next) => {
  try {
    const updated = await addLearningLogEntry(req.params.studentId, req.body);
    res.status(201).json(updated);
  } catch (error) {
    next(error);
  }
});

router.patch('/:studentId/plan', async (req, res, next) => {
  try {
    const updated = await updatePlacementPlan(req.params.studentId, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

export default router;
