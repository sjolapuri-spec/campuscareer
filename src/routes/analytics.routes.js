import { Router } from 'express';
import { getAnalytics, getYearAnalytics } from '../services/analytics.service.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const analytics = await getAnalytics(req.query);
    res.json(analytics);
  } catch (error) {
    next(error);
  }
});

router.get('/year/:year', async (req, res, next) => {
  try {
    const analytics = await getYearAnalytics(req.params.year);
    res.json(analytics);
  } catch (error) {
    next(error);
  }
});

export default router;
