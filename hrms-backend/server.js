// server.js — Main Express Application Entry Point
require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');
const path       = require('path');
const { getPool, DEMO_MODE } = require('./config/db');

// ── Routes
const authRoutes        = require('./routes/auth.routes');
const employeeRoutes    = require('./routes/employee.routes');
const attendanceRoutes  = require('./routes/attendance.routes');
const leaveRoutes       = require('./routes/leave.routes');
const payrollRoutes     = require('./routes/payroll.routes');
const overtimeRoutes    = require('./routes/overtime.routes');
const mastersRoutes     = require('./routes/masters.routes');
const essRoutes         = require('./routes/ess.routes');
const dashboardRoutes   = require('./routes/dashboard.routes');
const complianceRoutes  = require('./routes/compliance.routes');
const reportsRoutes     = require('./routes/reports.routes');
const automationsRoutes = require('./routes/automations.routes');
const appraisalsRoutes  = require('./routes/appraisals.routes');
const hrRoutes          = require('./routes/hr.routes');          // Helpdesk / ticketing

const app = express();

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            ...helmet.contentSecurityPolicy.getDefaultDirectives(),
            'img-src': ["'self'", 'data:', 'blob:'],
        },
    },
}));
// Allowed browser origins: the HRMS dev UI (FRONTEND_URL) plus this server itself (built UI).
const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5174',
    `http://localhost:${process.env.PORT || 5100}`,
];
app.use(cors({
    origin:      allowedOrigins,
    credentials: true,
    methods:     ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files (uploaded documents)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rate Limiter
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 min
    max:      300,
    message:  { success: false, message: 'Too many requests. Please try again later.' },
});
// app.use('/api', limiter);

// Auth endpoints get stricter limit
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000, // Increased for dev
    message:  { success: false, message: 'Too many login attempts.' },
});

// ── API Routes ─────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/employees',  employeeRoutes);
app.use('/api/hr/employees', employeeRoutes);  // Frontend alias
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave',      leaveRoutes);
app.use('/api/payroll',    payrollRoutes);
app.use('/api/overtime',   overtimeRoutes);
app.use('/api/masters',    mastersRoutes);
app.use('/api/hr-masters', mastersRoutes);  // Frontend alias for HRMS masters
app.use('/api/ess',        essRoutes);
app.use('/api/hr/journeys',   require('./routes/journeys.routes'));   // onboarding & exit checklists
app.use('/api/hr/engage',     require('./routes/engage.routes'));     // feed: announcements, praise, polls
app.use('/api/hr/surveys',    require('./routes/surveys.routes'));    // pulse surveys & eNPS
app.use('/api/hr/performance', require('./routes/performance.routes')); // goals, reviews, 360°, 9-box
app.use('/api/hr/hiring',     require('./routes/hiring.routes'));     // jobs, candidates, interviews, offers
app.use('/api/hr/learning',   require('./routes/learning.routes'));   // courses, training, skills, career paths
app.use('/api/hr/roster',     require('./routes/roster.routes'));     // shift roster
app.use('/api/hr/timesheets', require('./routes/timesheets.routes')); // project hours, weekly approval
app.use('/api/hr/rules',      require('./routes/rules.routes'));      // workflow rules & HR alerts
app.use('/api/hr/helpdesk',   hrRoutes);          // Helpdesk / ticketing
app.use('/api/hr',         dashboardRoutes); // HR dashboard & misc
app.use('/api/hr/compliance', complianceRoutes);
app.use('/api/hr/reports', reportsRoutes);
app.use('/api/hr/automations', automationsRoutes);
app.use('/api/hr/appraisals',  appraisalsRoutes);

// ── Branding (public: the login page needs it before anyone signs in) ─────────
// Only the company name and logo; nothing else is exposed.
app.get('/api/branding', async (req, res) => {
    const fallback = process.env.COMPANY_NAME || 'HRMS';
    try {
        const pool = await getPool();
        const r = await pool.request().query(
            "SELECT [key], value FROM AppSettings WHERE [key] IN ('COMPANY_NAME', 'COMPANY_LOGO')");
        const get = (k) => (r.recordset.find((x) => x.key === k) || {}).value || null;
        res.set('Cache-Control', 'public, max-age=300');
        res.json({ success: true, data: { company_name: get('COMPANY_NAME') || fallback, logo_url: get('COMPANY_LOGO') } });
    } catch (err) {
        res.json({ success: true, data: { company_name: fallback, logo_url: null } });
    }
});

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', async (req, res) => {
    try {
        const pool = await getPool();
        res.json({
            success: true,
            status:  'UP',
            demo:    DEMO_MODE,
            db:      pool.connected ? 'CONNECTED' : 'DISCONNECTED',
            time:    new Date().toISOString(),
            version: require('./package.json').version,
        });
    } catch (err) {
        res.status(503).json({ success: false, status: 'DOWN', db: 'ERROR', error: err.message });
    }
});

// ── Serve the built HRMS UI (hrms-frontend → npm run build → ./public) ─────────
const fs = require('fs');
const PUBLIC_DIR = path.join(__dirname, 'public');
if (fs.existsSync(path.join(PUBLIC_DIR, 'index.html'))) {
    app.use(express.static(PUBLIC_DIR));
    app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
    });
    console.log('[HRMS] Serving built UI from', PUBLIC_DIR);
}

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err);
    const status = err.status || 500;
    res.status(status).json({
        success: false,
        message: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5100;
async function startServer() {
    // Start the HTTP server first, so the UI works even when the DB is down
    // (e.g. developing outside the office network). APIs return 503 until the DB connects.
    // Demo mode only listens on this computer (127.0.0.1), never on the network.
    const HOST = DEMO_MODE ? '127.0.0.1' : undefined;
    app.listen(PORT, HOST, () => {
        if (DEMO_MODE) {
            console.log('\n🧪 DEMO MODE — no database. Sample data only, nothing is saved.');
            console.log(`🧪 Login: any username, password "${require('./demo/mockDb').DEMO_PASSWORD}"`);
        }
        console.log(`\n🚀 HRMS Backend (separate app) running on http://localhost:${PORT}`);
        console.log(`📌 Environment: ${process.env.NODE_ENV}`);
        console.log(`📌 DB: ${process.env.DB_SERVER}/${process.env.DB_DATABASE}\n`);
    });

    if (DEMO_MODE) return;
    const connectDb = async () => {
        try {
            await getPool();
        } catch (err) {
            console.warn('⚠️  DB not reachable yet — retrying in 30s. Server keeps running; APIs answer 503 meanwhile.');
            setTimeout(connectDb, 30000);
        }
    };
    connectDb();
}
startServer();



