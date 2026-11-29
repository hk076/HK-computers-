import express from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import type { CmsDatabase } from './src/types/cms.ts';
import { ensureWeddingStore, registerWeddingRoutes } from './src/server/weddingRoutes.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'wedding-db.json');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

function sanitizeString(input: unknown, maxLen = 500): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function createInitialDb(): CmsDatabase {
  const base: CmsDatabase = {
    admin: {
      username: 'admin',
      passwordHash: '',
      salt: '',
      setupComplete: false,
      updatedAt: new Date().toISOString(),
    },
    activityLogs: [],
    notifications: [],
  };
  ensureWeddingStore(base);
  return base;
}

function loadDb(): CmsDatabase {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')) as CmsDatabase;
      if (parsed && typeof parsed === 'object') {
        ensureWeddingStore(parsed);
        return parsed;
      }
    }
  } catch (err) {
    console.error('Database load warning, initializing clean wedding store:', err);
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

function saveDb(database: CmsDatabase): void {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(database, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

let db: CmsDatabase = loadDb();

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { hash: derived, salt: usedSalt };
}

function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  if (!expectedHash || !salt) return false;
  const { hash } = hashPassword(password, salt);
  const bufA = Buffer.from(hash, 'hex');
  const bufB = Buffer.from(expectedHash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface SessionPayload {
  sub: string;
  role: 'super_admin' | 'admin';
  iat: number;
  exp: number;
  nonce: string;
}

function createSessionToken(username: string): { token: string; expiresAt: number } {
  const now = Date.now();
  const exp = now + 8 * 60 * 60 * 1000;
  const payload: SessionPayload = {
    sub: username,
    role: 'super_admin',
    iat: now,
    exp,
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return { token: `${encoded}.${sig}`, expiresAt: exp };
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!constantTimeEqual(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!payload || typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string, limit = 10, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function logActivity(
  actor: string,
  action: string,
  module: string,
  details: string,
  req?: express.Request
) {
  db.activityLogs = db.activityLogs || [];
  db.activityLogs.unshift({
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    actor,
    action,
    module,
    details,
    ip: req ? getClientIp(req) : undefined,
    createdAt: new Date().toISOString(),
  });
  if (db.activityLogs.length > 300) db.activityLogs = db.activityLogs.slice(0, 300);
}

function addNotification(
  type: 'enquiry' | 'quote' | 'security' | 'system' | 'testimonial',
  title: string,
  message: string
) {
  db.notifications = db.notifications || [];
  db.notifications.unshift({
    id: `ntf-${crypto.randomUUID().slice(0, 8)}`,
    type,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  });
  if (db.notifications.length > 100) db.notifications = db.notifications.slice(0, 100);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '14mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

interface AdminAuthedRequest extends express.Request {
  adminUser?: string;
  adminRole?: 'super_admin' | 'admin';
}

function requireAdminAuth(
  req: AdminAuthedRequest,
  res: express.Response,
  next: express.NextFunction
) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : undefined;
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Panel.' });
    return;
  }
  req.adminUser = payload.sub;
  req.adminRole = payload.role;
  next();
}

// --- Admin Authentication Routes ---
app.get('/api/auth/status', (_req, res) => {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  const setupRequired = !envPasscode && !db.admin.setupComplete;
  res.json({
    setupRequired,
    envOverrideActive: Boolean(envPasscode),
    usernameHint: db.admin.username || 'admin',
  });
});

app.post('/api/auth/setup', (req, res) => {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode || db.admin.setupComplete) {
    res.status(403).json({ error: 'Admin setup is already locked.' });
    return;
  }
  const username = sanitizeString(req.body?.username, 40) || 'admin';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }
  const { hash, salt } = hashPassword(password);
  db.admin = {
    username,
    passwordHash: hash,
    salt,
    setupComplete: true,
    updatedAt: new Date().toISOString(),
  };
  logActivity(username, 'ADMIN_SETUP', 'Security', 'Initialized Wedding Studio admin account.', req);
  saveDb(db);

  const session = createSessionToken(username);
  res.json({ token: session.token, expiresAt: session.expiresAt, username });
});

app.post('/api/auth/login', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Too many login attempts. Please try again later.' });
    return;
  }

  const username = sanitizeString(req.body?.username, 40);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

  let authenticated = false;
  if (envPasscode && username === (db.admin.username || 'admin')) {
    authenticated = constantTimeEqual(password, envPasscode);
  } else if (db.admin.setupComplete && username === db.admin.username) {
    authenticated = verifyPassword(password, db.admin.passwordHash, db.admin.salt);
  } else if (!envPasscode && !db.admin.setupComplete) {
    res.status(400).json({ error: 'Admin account not initialized yet. Complete first-run setup.' });
    return;
  }

  if (!authenticated) {
    logActivity(username || 'unknown', 'LOGIN_FAILED', 'Security', 'Failed admin login attempt.', req);
    saveDb(db);
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  loginAttempts.delete(ip);
  logActivity(username, 'LOGIN_SUCCESS', 'Security', 'Admin signed in.', req);
  saveDb(db);

  const session = createSessionToken(username);
  res.json({ token: session.token, expiresAt: session.expiresAt, username });
});

// --- Wedding Invitation Studio Routes (Catalog, Builder, Customer Dashboard, Public Invites, Admin + Template Code Studio) ---
registerWeddingRoutes(app, {
  getDb: () => db,
  saveDb,
  requireAdminAuth,
  sessionSecret: SESSION_SECRET,
  uploadsDir: UPLOADS_DIR,
  sanitizeString,
  logActivity,
  addNotification,
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const PORT = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`HK Wedding Invitation Studio running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HK Wedding Invitation Studio:', err);
  process.exit(1);
});
