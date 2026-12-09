// The HRMS Express app: security headers, CORS, logging, body parsing, uploads, every API route, the built UI, 404
// and the error answer. Behaviour is the same as the old server.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { DEMO_MODE, getPool } from './config/db.js';
import authRoutes from './modules/auth/auth.routes.js';
import employeesRoutes from './modules/employees/employees.routes.js';
import attendanceRoutes from './modules/attendance/attendance.routes.js';
import leaveRoutes from './modules/leave/leave.routes.js';
import payrollRoutes from './modules/payroll/payroll.routes.js';
import overtimeRoutes from './modules/overtime/overtime.routes.js';
import mastersRoutes from './modules/masters/masters.routes.js';
import essRoutes from './modules/ess/ess.routes.js';
import journeysRoutes from './modules/journeys/journeys.routes.js';
import engageRoutes from './modules/engage/engage.routes.js';
import surveysRoutes from './modules/surveys/surveys.routes.js';
import performanceRoutes from './modules/performance/performance.routes.js';
import hiringRoutes from './modules/hiring/hiring.routes.js';
import learningRoutes from './modules/learning/learning.routes.js';
import rosterRoutes from './modules/roster/roster.routes.js';
import timesheetsRoutes from './modules/timesheets/timesheets.routes.js';
import rulesRoutes from './modules/rules/rules.routes.js';
import helpdeskRoutes from './modules/helpdesk/helpdesk.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import complianceRoutes from './modules/compliance/compliance.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';
import automationsRoutes from './modules/automations/automations.routes.js';
import appraisalsRoutes from './modules/appraisals/appraisals.routes.js';

const SRC_DIR = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_DIR = path.join(SRC_DIR, '..');
const PUBLIC_DIR = path.join(BACKEND_DIR, 'public');
const UPLOADS_DIR = path.join(BACKEND_DIR, 'uploads');
const PACKAGE = JSON.parse(fs.readFileSync(path.join(BACKEND_DIR, 'package.json'), 'utf8'));

/**
 * Every API mount, in the order of the old server.js (the order matters: /api/hr comes before /api/hr/compliance).
 */
const MOUNTS = [
  ['/api/auth', authRoutes],
  ['/api/employees', employeesRoutes],
  ['/api/hr/employees', employeesRoutes], // frontend alias
  ['/api/attendance', attendanceRoutes],
  ['/api/leave', leaveRoutes],
  ['/api/payroll', payrollRoutes],
  ['/api/overtime', overtimeRoutes],
  ['/api/masters', mastersRoutes],
  ['/api/hr-masters', mastersRoutes], // frontend alias for the HRMS masters
  ['/api/ess', essRoutes],
  ['/api/hr/journeys', journeysRoutes], // onboarding & exit checklists
  ['/api/hr/engage', engageRoutes], // feed: announcements, praise, polls
  ['/api/hr/surveys', surveysRoutes], // pulse surveys & eNPS
  ['/api/hr/performance', performanceRoutes], // goals, reviews, 360°, 9-box
  ['/api/hr/hiring', hiringRoutes], // jobs, candidates, interviews, offers
  ['/api/hr/learning', learningRoutes], // courses, training, skills, career paths
  ['/api/hr/roster', rosterRoutes], // shift roster
  ['/api/hr/timesheets', timesheetsRoutes], // project hours, weekly approval
  ['/api/hr/rules', rulesRoutes], // workflow rules & HR alerts
  ['/api/hr/helpdesk', helpdeskRoutes], // helpdesk / ticketing
  ['/api/hr', dashboardRoutes], // HR dashboard & misc
  ['/api/hr/compliance', complianceRoutes],
  ['/api/hr/reports', reportsRoutes],
  ['/api/hr/automations', automationsRoutes],
  ['/api/hr/appraisals', appraisalsRoutes],
];

function useSecurity(app) {
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'blob:'],
      },
    },
  }));
  // allowed browser origins: the HRMS dev UI (FRONTEND_URL) plus this server itself (built UI)
  const allowedOrigins = [process.env.FRONTEND_URL || 'http://localhost:5174', `http://localhost:${process.env.PORT || 5100}`];
  app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  // uploaded documents
  app.use('/uploads', express.static(UPLOADS_DIR));
}

function usePublicApi(app) {
  // branding (public: the login page needs it before anyone signs in) - only the company name and logo
  app.get('/api/branding', async (req, res) => {
    const fallback = process.env.COMPANY_NAME || 'HRMS';
    try {
      const pool = await getPool();
      const r = await pool.request().query("SELECT [key], value FROM AppSettings WHERE [key] IN ('COMPANY_NAME', 'COMPANY_LOGO')");
      const get = (k) => (r.recordset.find((x) => x.key === k) || {}).value || null;
      res.set('Cache-Control', 'public, max-age=300');
      res.json({ success: true, data: { company_name: get('COMPANY_NAME') || fallback, logo_url: get('COMPANY_LOGO') } });
    } catch {
      res.json({ success: true, data: { company_name: fallback, logo_url: null } });
    }
  });

  app.get('/api/health', async (req, res) => {
    try {
      const pool = await getPool();
      res.json({
        success: true,
        status: 'UP',
        demo: DEMO_MODE,
        db: pool.connected ? 'CONNECTED' : 'DISCONNECTED',
        time: new Date().toISOString(),
        version: PACKAGE.version,
      });
    } catch (err) {
      res.status(503).json({ success: false, status: 'DOWN', db: 'ERROR', error: err.message });
    }
  });
}

// the built HRMS UI (frontend -> npm run build -> backend/public)
function useBuiltUi(app) {
  if (!fs.existsSync(path.join(PUBLIC_DIR, 'index.html'))) return;
  app.use(express.static(PUBLIC_DIR));
  app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
  });
  console.log('[HRMS] Serving built UI from', PUBLIC_DIR);
}

function useErrorAnswers(app) {
  app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
  });
  // eslint-disable-next-line no-unused-vars -- Express needs the 4 arguments to see an error handler
  app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err);
    const status = err.status || 500;
    res.status(status).json({
      success: false,
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  });
}

export function createApp() {
  const app = express();
  useSecurity(app);
  for (const [prefix, router] of MOUNTS) app.use(prefix, router);
  usePublicApi(app);
  useBuiltUi(app);
  useErrorAnswers(app);
  return app;
}
