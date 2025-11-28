import { Router } from 'express';
import { listNotifications, createNotification } from '../services/notifications.service.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const notifications = await listNotifications(req.query);
    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const notification = await createNotification(req.body);
    res.status(201).json(notification);
  } catch (error) {
    next(error);
  }
});

export default router;
