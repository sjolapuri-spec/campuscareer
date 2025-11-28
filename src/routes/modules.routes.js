import { Router } from 'express';
import { listModules, getModuleById } from '../services/modules.service.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const modules = await listModules(req.query);
    res.json(modules);
  } catch (error) {
    next(error);
  }
});

router.get('/:moduleId', async (req, res, next) => {
  try {
    const module = await getModuleById(req.params.moduleId);
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    res.json(module);
  } catch (error) {
    next(error);
  }
});

export default router;
