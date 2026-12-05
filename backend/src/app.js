import express from 'express';
import cors from 'cors';
import { ApiError } from './utils/errors.js';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { routes } from './routes/index.js';
import { log } from './utils/logger.js';
const defaultOrigin = process.env.VERCEL || process.env.NODE_ENV === 'production'
  ? undefined : 'http://localhost:5173';

export function createApp({
  secret, expiresIn = '1h', authLimit = 20, apiLimit = 200,
  corsOrigin = process.env.CORS_ORIGIN ?? defaultOrigin,
  connectDatabase
}) {
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
  const app = express(); app.disable('x-powered-by'); app.use(helmet());
  if (process.env.VERCEL) app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.on('finish', () => log('request', { method: req.method, path: req.path, status: res.statusCode })); next();
  });
  if (corsOrigin && (!/^https?:\/\//.test(corsOrigin) || new URL(corsOrigin).origin !== corsOrigin)) {
    throw new Error('CORS_ORIGIN must be an exact HTTP or HTTPS origin');
  }
  app.use(cors({
    origin(origin, callback) {
      if (!origin || origin === corsOrigin) return callback(null, Boolean(origin));
      callback(new ApiError(403, 'Origin is not allowed'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    exposedHeaders: ['Retry-After']
  }));
  const limiter = max => rateLimit({ windowMs: 15 * 60 * 1000, limit: max, standardHeaders: 'draft-8', legacyHeaders: false,
    handler(req, res) { log('rate_limit_exceeded', { path: req.path }); res.status(429).json({ error: { message: 'Too many requests; try again later' } }); } });
  app.use('/api', limiter(apiLimit)); app.use(express.json({ limit: '16kb' }));
  app.get('/health', async (_req, res) => {
    try { await connectDatabase?.(); }
    catch { log('database_connection_failure'); }
    const connected = mongoose.connection.readyState === 1;
    res.status(connectDatabase && !connected ? 503 : 200).json({
      status: connectDatabase && !connected ? 'unavailable' : 'ok',
      database: connected ? 'connected' : 'disconnected',
      uptime: Math.floor(process.uptime())
    });
  });
  if (connectDatabase) {
    app.use('/api/v1', async (_req, _res, next) => {
      try { await connectDatabase(); }
      catch {
        log('database_connection_failure');
        throw new ApiError(503, 'Database temporarily unavailable');
      }
      next();
    });
  }
  const routers = routes(secret, expiresIn, limiter(authLimit));
  app.use('/api/v1/user', routers.user); app.use('/api/v1/emp', routers.emp);
  app.use((_req, res) => res.status(404).json({ error: { message: 'Route not found' } }));
  app.use((err, req, res, _next) => {
    let status = err.status ?? 500; let message = err.message;
    if (err.code === 11000) { status = 409; message = 'Username or email already exists'; }
    else if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON'; }
    else if (err.type === 'entity.too.large') { status = 413; message = 'Request body too large'; }
    else if (err.name === 'MulterError') {
      status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      message = status === 413 ? 'Profile picture must be 2 MB or smaller' : 'Invalid profile picture upload';
    }
    else if (err.name === 'ValidationError') { status = 400; message = 'Invalid data'; }
    if (status >= 500 && !(err instanceof ApiError)) message = 'Internal server error';
    log('error', { path: req.path, status, category: err.name });
    res.status(status).json({ error: { message } });
  });
  return app;
}
