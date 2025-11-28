import { Router } from 'express';
import { findStudentByCredentials } from '../services/students.service.js';
import { findCoordinatorByCredentials } from '../services/coordinators.service.js';

const router = Router();

router.post('/student', async (req, res, next) => {
  try {
    const student = await findStudentByCredentials(req.body);
    if (!student) return res.status(401).json({ message: 'Invalid credentials' });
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

router.post('/coordinator', async (req, res, next) => {
  try {
    const coordinator = await findCoordinatorByCredentials(req.body);
    if (!coordinator) return res.status(401).json({ message: 'Invalid credentials' });
    res.json({
      id: coordinator.id,
      name: coordinator.name,
      username: coordinator.username,
      role: coordinator.role,
      email: coordinator.email,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
