import express from 'express';
import morgan from 'morgan';
import path from 'path';

import studentsRouter from './routes/students.routes.js';
import modulesRouter from './routes/modules.routes.js';
import dashboardsRouter from './routes/dashboards.routes.js';
import notificationsRouter from './routes/notifications.routes.js';
import readinessRouter from './routes/readiness.routes.js';
import analyticsRouter from './routes/analytics.routes.js';
import roadmapsRouter from './routes/roadmaps.routes.js';
import authRouter from './routes/auth.routes.js';

const app = express();

app.use(express.json());
app.use(morgan('dev'));
app.use(express.static(path.resolve(process.cwd(), 'public')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'CareerCompass API' });
});

app.use('/api/students', studentsRouter);
app.use('/api/modules', modulesRouter);
app.use('/api/dashboards', dashboardsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/readiness', readinessRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/roadmaps', roadmapsRouter);
app.use('/api/auth', authRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Internal server error' });
});

export default app;
