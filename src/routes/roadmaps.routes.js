import { Router } from 'express';
import { listRoadmaps, getRoadmapById, addRoadmap, updateRoadmap } from '../services/roadmaps.service.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const roadmaps = await listRoadmaps();
    res.json(roadmaps);
  } catch (error) {
    next(error);
  }
});

router.get('/:roadmapId', async (req, res, next) => {
  try {
    const roadmap = await getRoadmapById(req.params.roadmapId);
    if (!roadmap) return res.status(404).json({ message: 'Roadmap not found' });
    res.json(roadmap);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const roadmap = await addRoadmap(req.body);
    res.status(201).json(roadmap);
  } catch (error) {
    next(error);
  }
});

router.put('/:roadmapId', async (req, res, next) => {
  try {
    const roadmap = await updateRoadmap(req.params.roadmapId, req.body);
    res.json(roadmap);
  } catch (error) {
    next(error);
  }
});

export default router;
