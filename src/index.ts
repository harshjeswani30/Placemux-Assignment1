import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { logger } from './utils/logger';

// Load environment variables first
dotenv.config();

// Route imports
import companyRoutes      from './routes/company.routes';
import companiesRoutes    from './routes/companies.routes';
import jobsRoutes         from './routes/jobs.routes';
import candidatesRoutes   from './routes/candidates.routes';
import applicationsRoutes from './routes/applications.routes';
import skillsRoutes       from './routes/skills.routes';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ─────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Structured request logging (PDF requirement)
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info('HTTP request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration_ms: Date.now() - start,
      ip: req.ip,
    });
  });
  next();
});

// ── Health Check ──────────────────────────────────────────
app.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: '🚀 Model Marketplace API is running',
    version: '1.0.0',
    stack: 'Node.js + Express + TypeScript + Supabase PostgreSQL',
    endpoints: {
      'Company Onboarding': '/api/company',
      'Companies':          '/api/companies',
      'Jobs':               '/api/jobs',
      'Candidates':         '/api/candidates',
      'Applications':       '/api/applications',
      'Skills':             '/api/skills',
    },
  });
});

// ── Routes ────────────────────────────────────────────────

// Deliverable 2: Company Onboarding + KYC
app.use('/api/company',      companyRoutes);

// Deliverable 1: Marketplace Entities
app.use('/api/companies',    companiesRoutes);
app.use('/api/jobs',         jobsRoutes);
app.use('/api/candidates',   candidatesRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/skills',       skillsRoutes);

// ── 404 Handler ───────────────────────────────────────────
app.use((req: Request, res: Response) => {
  logger.warn('Route not found', { method: req.method, path: req.path });
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Global Error Handler ──────────────────────────────────
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled exception', { message: err.message, stack: err.stack });
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start Server ──────────────────────────────────────────
app.listen(PORT, () => {
  logger.info('Server started', { port: PORT, env: process.env.NODE_ENV ?? 'development' });
  console.log(`\n✅ Model Marketplace API → http://localhost:${PORT}`);
});

export default app;
