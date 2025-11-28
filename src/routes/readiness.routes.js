import { Router } from 'express';
import { listReadinessStages, getReadinessStage, getStageByYear } from '../services/readiness.service.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const stages = await listReadinessStages();
    res.json(stages);
  } catch (error) {
    next(error);
  }
});

router.get('/:stageId', async (req, res, next) => {
  try {
    const stage = await getReadinessStage(req.params.stageId);
    if (!stage) return res.status(404).json({ message: 'Stage not found' });
    res.json(stage);
  } catch (error) {
    next(error);
  }
});

router.get('/year/:year', async (req, res, next) => {
  try {
    const stage = await getStageByYear(Number(req.params.year));
    if (!stage) return res.status(404).json({ message: 'Stage not mapped to year' });
    res.json(stage);
  } catch (error) {
    next(error);
  }
});

export default router;
