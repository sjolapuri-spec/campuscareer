import { readJSON, writeJSON } from '../utils/jsonDb.js';
import { v4 as uuid } from 'uuid';

const NOTIFICATIONS_FILE = 'notifications.json';

export async function listNotifications({ audience, target }) {
  const notifications = await readJSON(NOTIFICATIONS_FILE);
  return notifications.filter((notification) => {
    if (audience && notification.audience !== audience && notification.audience !== 'all') return false;
    if (target && notification.targets.length && !notification.targets.includes(target)) return false;
    return true;
  });
}

export async function createNotification(payload) {
  const notifications = await readJSON(NOTIFICATIONS_FILE);
  const newNotification = {
    id: uuid(),
    title: payload.title,
    message: payload.message,
    audience: payload.audience || 'all',
    targets: payload.targets || [],
    category: payload.category || 'general',
    severity: payload.severity || 'info',
    actionUrl: payload.actionUrl || null,
    createdAt: new Date().toISOString(),
  };
  notifications.unshift(newNotification);
  await writeJSON(NOTIFICATIONS_FILE, notifications);
  return newNotification;
}
