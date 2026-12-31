import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { config } from './config.js';
import { ensureSeeded } from './seed.js';
import { AVATARS_DIR } from './lib/uploads.js';
import { closeRealtime, getOnlineUserIds, initRealtime } from './lib/realtime.js';
import { careerUpWafMiddleware } from './lib/waf.js';
import { OPENAPI_SPEC, renderSwaggerExplorerHtml } from './lib/openapi.js';
import coreRoutes from './routes/core.js';
import networkRoutes from './routes/network.js';
import careerRoutes from './routes/career.js';
import launchpadRoutes, { publicCertificateRoutes } from './routes/launchpad.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://accounts.google.com', 'https://apis.google.com', 'https://cdn.jsdelivr.net'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://accounts.google.com'],
      fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'", 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com', 'https://www.googleapis.com', 'https://accounts.google.com', 'wss:', 'ws:'],
      frameSrc: ["'self'", 'https://www.youtube.com', 'https://www.youtube-nocookie.com', 'https://accounts.google.com', 'https://*.firebaseapp.com'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));
app.use(cors({ origin: config.clientOrigins, credentials: true }));
app.use(express.json({
  limit: '8mb',
  verify: (req, _res, buf) => { req.rawBody = buf.toString('utf8'); },
}));
app.use(careerUpWafMiddleware);

// Structured telemetry & p50/p95 API latency monitor
const latencyWindow = [];
let totalApiRequests = 0;
let totalApiErrors = 0;
const startedAt = Date.now();

app.use('/api', (req, res, next) => {
  const t0 = performance.now();
  const origEnd = res.end.bind(res);
  res.end = (...args) => {
    const ms = Math.round((performance.now() - t0) * 10) / 10;
    if (!res.headersSent) res.setHeader('X-Response-Time', `${ms}ms`);
    totalApiRequests += 1;
    if (res.statusCode >= 500) totalApiErrors += 1;
    latencyWindow.push(ms);
    if (latencyWindow.length > 500) latencyWindow.shift();
    if (process.env.STRUCTURED_LOGS === '1') {
      console.log(JSON.stringify({ ts: new Date().toISOString(), method: req.method, path: req.originalUrl, status: res.statusCode, ms }));
    }
    return origEnd(...args);
  };
  next();
});

function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

// Rate limiting (protects auth brute-force & API abuse)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT) || 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  validate: false,
  message: { error: 'Too many authentication attempts. Please try again shortly.' },
});
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.OTP_RATE_LIMIT) || 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  validate: false,
  message: { error: 'Too many OTP requests. Please wait 15 minutes before trying again.' },
});
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.PAYMENT_RATE_LIMIT) || 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  validate: false,
  message: { error: 'Too many payment requests. Please wait before trying again.' },
});
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.API_RATE_LIMIT) || 2000,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  validate: false,
  message: { error: 'Too many requests. Slow down a bit.' },
});

app.use('/uploads/avatars', express.static(AVATARS_DIR, {
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
  },
}));
app.get('/api/health', (_req, res) => res.json({
  ok: true,
  db: mongoose.connection.readyState === 1,
  realtime: true,
  onlineUsers: getOnlineUserIds().length,
  tools: ['socket.io', 'zod', 'helmet', 'express-rate-limit', 'multer', 'nodemailer', 'safeline-waf', 'jose', 'xss', 'totp-2fa', 'webauthn', 'google-oauth'],
}));
app.get('/api/metrics', (_req, res) => res.json({
  ok: true,
  uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
  totalRequests: totalApiRequests,
  serverErrors: totalApiErrors,
  p50Ms: percentile(latencyWindow, 50),
  p95Ms: percentile(latencyWindow, 95),
  memoryRssMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
}));
app.get('/api/openapi.json', (_req, res) => res.json(OPENAPI_SPEC));
app.get('/api/docs', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderSwaggerExplorerHtml());
});
app.use('/api/auth/phone', otpLimiter);
app.use('/api/payments', paymentLimiter);
app.use('/api/auth', authLimiter);
app.use('/api', apiLimiter);
app.use('/api', publicCertificateRoutes);
app.use('/api', coreRoutes);
app.use('/api', networkRoutes);
app.use('/api', careerRoutes);
app.use('/api', launchpadRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

// Serve the built React app (client/dist) when it exists, so one process runs the whole site.
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist));
  app.get(/^(?!\/api\/|\/uploads\/|\/socket\.io\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File exceeds the 5 MB limit.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That file is too large.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  if (err.code === 11000) return res.status(409).json({ error: 'That record already exists.' });
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ error: err.message });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong. Please try again.' : err.message });
});

let connectPromise = null;

/** Connects the server's mongoose instance once per process/serverless container and seeds idempotently. */
export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!connectPromise) {
    connectPromise = mongoose
      .connect(config.mongoUri)
      .then(async () => {
        console.log(`MongoDB connected: ${config.mongoUri.replace(/\/\/[^@]*@/, '//***@')}`);
        if (config.seedOnStart) {
          const alreadySeeded = process.env.VERCEL
            && (await mongoose.connection.db.collection('courses').estimatedDocumentCount()) > 0
            && (await mongoose.connection.db.collection('users').estimatedDocumentCount()) > 0;
          if (!alreadySeeded) await ensureSeeded();
        }
      })
      .catch((err) => {
        connectPromise = null;
        throw err;
      });
  }
  await connectPromise;
}

export async function start() {
  await connectDatabase();
  const httpServer = http.createServer(app);
  initRealtime(httpServer, config.clientOrigins);
  await new Promise((resolve) => httpServer.listen(config.port, resolve));
  console.log(`CareerUp API + Socket.IO running on http://localhost:${config.port}`);
  return { httpServer, close: () => { closeRealtime(); httpServer.close(); } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  start().catch((err) => {
    console.error('Failed to start:', err.message);
    process.exit(1);
  });
}

export default app;
