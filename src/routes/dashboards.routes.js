import { Router } from 'express';
import { getStudentDashboard, getCoordinatorDashboard } from '../services/dashboards.service.js';

const router = Router();

router.get('/student/:studentId', async (req, res, next) => {
  try {
    const dashboard = await getStudentDashboard(req.params.studentId);
    res.json(dashboard);
  } catch (error) {
    next(error);
  }
});

router.get('/coordinator', async (req, res, next) => {
  try {
    const dashboard = await getCoordinatorDashboard(req.query);
    res.json(dashboard);
  } catch (error) {
    next(error);
  }
});

export default router;
