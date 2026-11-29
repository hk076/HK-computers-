import express from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  BLOG_IMAGE_MAP,
  createInitialDatabase,
  DEFAULT_FOUNDER_PROFILE,
  FOUNDER_PORTRAIT_URL,
  HERO_ENTERPRISE_IMG,
  INITIAL_MEDIA,
  SERVICE_IMAGE_MAP,
} from './src/data/seedData.ts';
import type {
  CmsDatabase,
  EnquiryItem,
  MediaCategory,
  MediaItem,
  ProposalItem,
  ServiceItem,
  PortfolioItem,
  BlogPost,
  FaqItem,
  TestimonialItem,
  RedirectRule,
} from './src/types/cms.ts';
import type { BillingStaffRole } from './src/types/billing.ts';
import { getRolePermissions } from './src/utils/billingCalc.ts';
import {
  ensureBillingStore,
  registerBillingRoutes,
  sanitizeBillingForClient,
} from './src/server/billingRoutes.ts';
import {
  ensureWeddingStore,
  registerWeddingRoutes,
  sanitizeWeddingForAdmin,
} from './src/server/weddingRoutes.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'hkcomputers-db.json');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Signing secret stays in server memory if SESSION_SECRET is unset
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// --- Database Load & Atomic Persistence ---
function migrateDbIfNeeded(parsed: CmsDatabase): boolean {
  let changed = false;

  // 1. Sync Hariom Kushwah's authentic founder profile & portrait if still on initial placeholder
  if (!parsed.founder?.photo || parsed.founder?.name?.en === 'Founder & Managing Director') {
    parsed.founder = { ...DEFAULT_FOUNDER_PROFILE };
    changed = true;
  }

  // 2. Register founder portrait in Media Library if absent
  if (Array.isArray(parsed.media) && !parsed.media.some((m) => m.url === FOUNDER_PORTRAIT_URL)) {
    const founderMedia = INITIAL_MEDIA.find((m) => m.url === FOUNDER_PORTRAIT_URL);
    if (founderMedia) {
      parsed.media.unshift(founderMedia);
      changed = true;
    }
  }

  // 3. Ensure Homepage has the Founder Profile section & updated hero copy without overriding custom edits
  const home = parsed.pages?.find((p) => p.slug === 'home');
  if (home) {
    const hero = home.sections.find((s) => s.key === 'hero');
    if (hero && hero.heading.hi === 'हम आपके व्यवसाय को डिजिटल पहचान देते हैं।') {
      hero.heading.en = 'Smart Digital Solutions for Growing Businesses';
      hero.heading.hi =
        'आपके व्यवसाय को डिजिटल पहचान और नई ऊंचाइयों तक पहुँचाने के लिए आधुनिक तकनीकी समाधान।';
      changed = true;
    }

    if (!home.sections.some((s) => s.key === 'founder')) {
      const insertAt = Math.min(2, home.sections.length);
      home.sections.splice(insertAt, 0, {
        id: 'home-founder',
        key: 'founder',
        label: 'Founder Profile',
        heading: {
          en: 'Meet the Founder Behind HK COMPUTERS',
          hi: 'HK COMPUTERS के संस्थापक से मिलें',
        },
        description: {
          en: 'Direct leadership, accountable engineering, and practical technology guidance for local entrepreneurs and growing enterprises.',
          hi: 'स्थानीय उद्यमियों, संस्थानों और बढ़ते व्यवसायों के लिए सीधा मार्गदर्शन और भरोसेमंद तकनीकी समाधान।',
        },
        image: FOUNDER_PORTRAIT_URL,
        ctaText: { en: 'View Full Profile', hi: 'संपूर्ण परिचय देखें' },
        ctaLink: '/founder',
        secondaryCtaText: { en: 'Get Free Consultation', hi: 'मुफ्त परामर्श लें' },
        secondaryCtaLink: '/quote',
        enabled: true,
        sortOrder: 3,
      });
      home.sections = home.sections.map((s, idx) => ({ ...s, sortOrder: idx + 1 }));
      changed = true;
    }

    if (hero && hero.image === '/src/assets/images/hero_digital_agency_1795320752863.jpg') {
      hero.image = HERO_ENTERPRISE_IMG;
      changed = true;
    }
  }

  // 4. Ensure every built-in service uses its own distinct art-directed image (preserves custom /uploads/ assets)
  if (Array.isArray(parsed.services)) {
    for (const srv of parsed.services) {
      const dedicated = SERVICE_IMAGE_MAP[srv.slug];
      const isBuiltInPath = !srv.image || srv.image.startsWith('/src/assets/images/');
      if (dedicated && isBuiltInPath && srv.image !== dedicated) {
        srv.image = dedicated;
        srv.banner = dedicated;
        srv.gallery = [dedicated];
        changed = true;
      }
    }
  }

  // 5. Ensure every built-in blog post uses its own dedicated blog image distinct from service visuals
  if (Array.isArray(parsed.blog)) {
    for (const post of parsed.blog) {
      const dedicated = BLOG_IMAGE_MAP[post.slug];
      const isBuiltInPath = !post.featuredImage || post.featuredImage.startsWith('/src/assets/images/');
      if (dedicated && isBuiltInPath && post.featuredImage !== dedicated) {
        post.featuredImage = dedicated;
        changed = true;
      }
    }
  }

  // 6. Deduplicate & register all built-in art-directed media assets in Media Library
  if (Array.isArray(parsed.media)) {
    const seenUrls = new Set<string>();
    const deduped: MediaItem[] = [];
    for (const m of parsed.media) {
      if (!seenUrls.has(m.url)) {
        seenUrls.add(m.url);
        deduped.push(m);
      } else {
        changed = true;
      }
    }
    parsed.media = deduped;
    for (const builtIn of INITIAL_MEDIA) {
      if (!seenUrls.has(builtIn.url)) {
        parsed.media.push(builtIn);
        seenUrls.add(builtIn.url);
        changed = true;
      }
    }
  }

  // 7. Sync soft canvas color token & dot-separated tagline if still on default pipe format
  if (parsed.settings?.colors?.soft === '#F3F6FA') {
    parsed.settings.colors.soft = '#F7F9FC';
    changed = true;
  }
  if (parsed.settings?.tagline?.trim().toUpperCase() === 'WE DESIGN | WE DEVELOP | WE DELIVER') {
    parsed.settings.tagline = 'WE DESIGN · WE DEVELOP · WE DELIVER';
    changed = true;
  }

  // 8. Ensure Billing & Business Management store is initialized
  if (!parsed.billing) {
    ensureBillingStore(parsed);
    changed = true;
  } else {
    ensureBillingStore(parsed);
  }

  // 9. Ensure Digital Wedding Invitations store is initialized
  if (!parsed.wedding) {
    ensureWeddingStore(parsed);
    changed = true;
  } else {
    ensureWeddingStore(parsed);
  }

  return changed;
}

function loadDb(): CmsDatabase {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as CmsDatabase;
      if (parsed && parsed.settings && Array.isArray(parsed.services)) {
        if (migrateDbIfNeeded(parsed)) {
          saveDb(parsed);
        }
        return parsed;
      }
    }
  } catch (err) {
    console.error('Database read warning, initializing fresh store:', err);
  }
  const initial = createInitialDatabase();
  saveDb(initial);
  return initial;
}

function saveDb(db: CmsDatabase): void {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

let db: CmsDatabase = loadDb();

// --- Crypto & Auth Helpers ---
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

function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface SessionPayload {
  sub: string;
  role: BillingStaffRole;
  displayName: string;
  iat: number;
  exp: number;
  nonce: string;
}

function createSessionToken(
  username: string,
  role: BillingStaffRole = 'super_admin',
  displayName = 'Hariom Kushwah'
): { token: string; expiresAt: number } {
  const timeoutMinutes = Math.max(10, Math.min(720, db.settings.security.sessionTimeoutMinutes || 60));
  const now = Date.now();
  const exp = now + timeoutMinutes * 60 * 1000;
  const payload: SessionPayload = {
    sub: username,
    role,
    displayName,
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
  if (!constantTimeStringEqual(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!payload || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// --- Rate Limiting (in-memory per IP) ---
interface RateRecord {
  count: number;
  resetAt: number;
}

const loginAttempts = new Map<string, RateRecord>();
const publicFormAttempts = new Map<string, RateRecord>();

function checkRateLimit(store: Map<string, RateRecord>, ip: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = store.get(ip);
  if (!entry || entry.resetAt < now) {
    store.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function logActivity(actor: string, action: string, entity: string, details: string, req: express.Request): void {
  db.activityLogs.unshift({
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    actor,
    action,
    entity,
    details,
    ip: getClientIp(req),
    createdAt: new Date().toISOString(),
  });
  if (db.activityLogs.length > 300) {
    db.activityLogs = db.activityLogs.slice(0, 300);
  }
}

function addNotification(
  type: 'enquiry' | 'quote' | 'testimonial' | 'security' | 'system',
  title: string,
  message: string
): void {
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    type,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  });
  if (db.notifications.length > 100) {
    db.notifications = db.notifications.slice(0, 100);
  }
}

function generateEnquiryCode(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `HKC-${y}${m}${day}-${rand}`;
}

function generateProposalNumber(): string {
  const year = new Date().getFullYear();
  const seq = String(db.proposals.length + 1).padStart(4, '0');
  return `HKC-PROP-${year}-${seq}`;
}

// --- Safe Image Upload Validation (Magic Bytes + MIME) ---
const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

function detectImageTypeFromBuffer(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // GIF: GIF87a or GIF89a
  if (buf.subarray(0, 6).toString('ascii') === 'GIF87a' || buf.subarray(0, 6).toString('ascii') === 'GIF89a') {
    return 'image/gif';
  }
  // WEBP: RIFF....WEBP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

function safeUploadPath(filename: string): string | null {
  const cleanName = path.basename(filename);
  const resolved = path.resolve(UPLOADS_DIR, cleanName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  return resolved;
}

function sanitizeString(input: unknown, maxLen = 5000): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

// --- Express App Setup ---
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '14mb' }));

// Security headers (preserve iframe embedding for AI Studio preview)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Serve validated uploaded images strictly from UPLOADS_DIR
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    dotfiles: 'deny',
    index: false,
    maxAge: '7d',
  })
);

// Serve uploaded wedding audio & studio assets with full byte-range seeking support
const PUBLIC_AISTUDIO_DIR = path.resolve(__dirname, 'public/assets/aistudio');
if (fs.existsSync(PUBLIC_AISTUDIO_DIR)) {
  app.use(
    '/assets/aistudio',
    express.static(PUBLIC_AISTUDIO_DIR, {
      dotfiles: 'deny',
      index: false,
      acceptRanges: true,
      maxAge: '7d',
    })
  );
}

// Dynamic Redirect Manager middleware
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/admin') || req.path.startsWith('/uploads/')) {
    return next();
  }
  const match = db.redirects.find((r) => r.active && r.fromPath === req.path);
  if (match && match.toPath && match.toPath.startsWith('/')) {
    return res.redirect(match.statusCode === 302 ? 302 : 301, match.toPath);
  }
  next();
});

// --- Auth Middleware ---
interface AuthedRequest extends express.Request {
  adminUser?: string;
  adminRole?: BillingStaffRole;
  adminDisplayName?: string;
}

function requireAdminAuth(req: AuthedRequest, res: express.Response, next: express.NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Panel.' });
    return;
  }

  // If this session belongs to a staff user (not primary super_admin), verify they remain active
  const primaryUsername = db.admin.username || 'admin';
  if (payload.sub !== primaryUsername) {
    const billing = ensureBillingStore(db);
    const staff = (billing.staffUsers || []).find(
      (u) => u.username.toLowerCase() === payload.sub.toLowerCase()
    );
    if (!staff || !staff.active) {
      res.status(401).json({ error: 'Your staff account has been disabled or removed. Contact Super Admin.' });
      return;
    }
    req.adminUser = staff.username;
    req.adminRole = staff.role;
    req.adminDisplayName = staff.displayName || staff.username;
  } else {
    req.adminUser = payload.sub;
    req.adminRole = payload.role || 'super_admin';
    req.adminDisplayName = payload.displayName || db.founder?.name?.en || 'Hariom Kushwah';
  }
  next();
}

// --- SEO Routes: Sitemap & Robots.txt ---
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(db.settings.seoDefaults.robotsTxt);
});

app.get('/sitemap.xml', (_req, res) => {
  const baseUrl = (db.settings.website || 'https://www.hkcomputers.in').replace(/\/$/, '');
  const staticPaths = [
    '/',
    '/about',
    '/founder',
    '/services',
    '/portfolio',
    '/case-studies',
    '/blog',
    '/faq',
    '/testimonials',
    '/contact',
    '/quote',
    '/privacy-policy',
    '/terms-conditions',
    '/disclaimer',
  ];
  const servicePaths = db.services.filter((s) => s.status === 'published').map((s) => `/services/${s.slug}`);
  const portfolioPaths = db.portfolio.filter((p) => p.status === 'published').map((p) => `/portfolio/${p.slug}`);
  const blogPaths = db.blog.filter((b) => b.status === 'published').map((b) => `/blog/${b.slug}`);

  const allUrls = [...staticPaths, ...servicePaths, ...portfolioPaths, ...blogPaths];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls
    .map((u) => `  <url>\n    <loc>${baseUrl}${u}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

// --- Auth Routes ---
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
    res.status(403).json({ error: 'Admin setup is already locked. Public admin registration is disabled.' });
    return;
  }
  const username = sanitizeString(req.body?.username, 40) || 'admin';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8) {
    res.status(400).json({ error: 'Choose a strong password with at least 8 characters.' });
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
  logActivity(username, 'ADMIN_SETUP', 'Security', 'Completed first-run admin account initialization.', req);
  addNotification('security', 'Admin Account Initialized', `Admin account "${username}" has been secured.`);
  saveDb(db);

  const primaryDisplayName = db.founder?.name?.en || 'Hariom Kushwah';
  const session = createSessionToken(username, 'super_admin', primaryDisplayName);
  res.json({
    token: session.token,
    expiresAt: session.expiresAt,
    username,
    user: {
      username,
      displayName: primaryDisplayName,
      role: 'super_admin' as BillingStaffRole,
      permissions: getRolePermissions('super_admin'),
    },
  });
});

app.post('/api/auth/login', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(loginAttempts, ip, 8, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes before retrying.' });
    return;
  }

  const username = sanitizeString(req.body?.username, 40);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

  let authenticated = false;
  let authedUsername = username;
  let authedRole: BillingStaffRole = 'super_admin';
  let authedDisplayName = db.founder?.name?.en || 'Hariom Kushwah';

  if (envPasscode && username === (db.admin.username || 'admin')) {
    authenticated = constantTimeStringEqual(password, envPasscode);
  } else if (db.admin.setupComplete && username === db.admin.username) {
    authenticated = verifyPassword(password, db.admin.passwordHash, db.admin.salt);
  } else if (!envPasscode && !db.admin.setupComplete) {
    res.status(400).json({ error: 'Admin account not initialized yet. Complete first-run setup.' });
    return;
  }

  // Fallback: check RBAC billing staff users (active accounts only)
  if (!authenticated && username) {
    const billing = ensureBillingStore(db);
    const staff = (billing.staffUsers || []).find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    if (staff && staff.active && staff.passwordHash && staff.passwordSalt) {
      if (verifyPassword(password, staff.passwordHash, staff.passwordSalt)) {
        authenticated = true;
        authedUsername = staff.username;
        authedRole = staff.role;
        authedDisplayName = staff.displayName || staff.username;
        staff.lastLoginAt = new Date().toISOString();
      }
    }
  }

  if (!authenticated) {
    logActivity(username || 'unknown', 'LOGIN_FAILED', 'Security', 'Failed admin login attempt.', req);
    saveDb(db);
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  loginAttempts.delete(ip);
  logActivity(
    authedUsername,
    'LOGIN_SUCCESS',
    'Security',
    `${authedDisplayName} (${authedRole}) signed in successfully.`,
    req
  );
  saveDb(db);

  const session = createSessionToken(authedUsername, authedRole, authedDisplayName);
  res.json({
    token: session.token,
    expiresAt: session.expiresAt,
    username: authedUsername,
    user: {
      username: authedUsername,
      displayName: authedDisplayName,
      role: authedRole,
      permissions: getRolePermissions(authedRole),
    },
  });
});

app.post('/api/auth/logout', requireAdminAuth, (req: AuthedRequest, res) => {
  logActivity(req.adminUser || 'admin', 'LOGOUT', 'Security', 'Admin signed out.', req);
  saveDb(db);
  res.json({ ok: true });
});

// --- Public API Routes ---
app.get('/api/public/site', (_req, res) => {
  res.json({
    settings: db.settings,
    founder: db.founder,
    pages: db.pages.filter((p) => p.status === 'published'),
    services: db.services
      .filter((s) => s.status === 'published')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    portfolio: db.portfolio.filter((p) => p.status === 'published'),
    blog: db.blog
      .filter((b) => b.status === 'published')
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    faqs: db.faqs
      .filter((f) => f.status === 'published')
      .sort((a, b) => a.sortOrder - b.sortOrder),
    testimonials: db.testimonials.filter((t) => t.status === 'published'),
  });
});

app.get('/api/public/metrics', (_req, res) => {
  const cfg = db.settings.metrics || {
    foundingYear: 2021,
    completedProjectsBaseline: 48,
    happyClientsBaseline: 35,
  };

  const foundingYear = Math.min(
    new Date().getFullYear(),
    Math.max(2000, Number(cfg.foundingYear) || 2021)
  );
  const yearsOfExperience = Math.max(1, new Date().getFullYear() - foundingYear);

  const publishedPortfolioCount = db.portfolio.filter((p) => p.status === 'published').length;
  const acceptedProposalsCount = db.proposals.filter((p) => p.status === 'Accepted').length;
  const completedProjects =
    Math.max(0, Number(cfg.completedProjectsBaseline) || 0) +
    publishedPortfolioCount +
    acceptedProposalsCount;

  const publishedTestimonialsCount = db.testimonials.filter((t) => t.status === 'published').length;
  const wonEnquiriesCount = db.enquiries.filter((e) => e.status === 'Won' && !e.archived).length;
  const happyClients =
    Math.max(0, Number(cfg.happyClientsBaseline) || 0) +
    publishedTestimonialsCount +
    wonEnquiriesCount;

  const publishedServices = db.services.filter((s) => s.status === 'published').length;

  res.setHeader('Cache-Control', 'no-store');
  res.json({
    completedProjects,
    happyClients,
    yearsOfExperience,
    publishedServices,
    updatedAt: new Date().toISOString(),
  });
});

app.post('/api/public/enquiry', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(publicFormAttempts, ip, 12, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many submissions. Please try again shortly or call +91 7400740765.' });
    return;
  }

  const name = sanitizeString(req.body?.name, 120);
  const phone = sanitizeString(req.body?.phone, 30);
  const email = sanitizeString(req.body?.email, 160);
  const business = sanitizeString(req.body?.business, 160);
  const service = sanitizeString(req.body?.service, 160) || 'General Consultation';
  const message = sanitizeString(req.body?.message, 3000);
  const budget = sanitizeString(req.body?.budget, 120);
  const timeline = sanitizeString(req.body?.timeline, 120);
  const referenceUrl = sanitizeString(req.body?.referenceUrl, 300);
  const type = req.body?.type === 'quote' ? 'quote' : 'contact';
  const sourcePage = sanitizeString(req.body?.sourcePage, 200) || '/contact';

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    res.status(400).json({ error: 'Please enter a valid 10-digit phone or WhatsApp number.' });
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const now = new Date().toISOString();
  const enquiry: EnquiryItem = {
    id: `enq-${crypto.randomUUID().slice(0, 8)}`,
    enquiryCode: generateEnquiryCode(),
    type,
    name,
    phone,
    email,
    business,
    service,
    message,
    budget,
    timeline,
    referenceUrl,
    source: type === 'quote' ? 'Website Quote Wizard' : 'Website Contact Form',
    sourcePage,
    status: 'New',
    notes: '',
    followUpDate: '',
    archived: false,
    createdAt: now,
    updatedAt: now,
  };

  db.enquiries.unshift(enquiry);
  addNotification(
    type === 'quote' ? 'quote' : 'enquiry',
    type === 'quote' ? `New Quote Request (${enquiry.enquiryCode})` : `New Enquiry (${enquiry.enquiryCode})`,
    `${name} enquired about ${service} (${phone}).`
  );
  saveDb(db);

  res.status(201).json({
    ok: true,
    enquiryCode: enquiry.enquiryCode,
    createdAt: enquiry.createdAt,
  });
});

app.post('/api/public/testimonial', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(publicFormAttempts, ip, 6, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many submissions. Please try again later.' });
    return;
  }
  const clientName = sanitizeString(req.body?.clientName, 120);
  const role = sanitizeString(req.body?.role, 120);
  const organization = sanitizeString(req.body?.organization, 160);
  const service = sanitizeString(req.body?.service, 160);
  const quoteText = sanitizeString(req.body?.quote, 1200);

  if (clientName.length < 2 || quoteText.length < 15) {
    res.status(400).json({ error: 'Please provide your name and a genuine review of at least 15 characters.' });
    return;
  }

  const item: TestimonialItem = {
    id: `test-${crypto.randomUUID().slice(0, 8)}`,
    clientName,
    role,
    organization,
    service,
    quote: { en: quoteText, hi: quoteText },
    status: 'pending',
    featured: false,
    createdAt: new Date().toISOString(),
  };

  db.testimonials.unshift(item);
  addNotification(
    'testimonial',
    'New Client Testimonial Pending Review',
    `${clientName} (${organization || 'Client'}) submitted feedback for review.`
  );
  saveDb(db);
  res.status(201).json({ ok: true, id: item.id });
});

app.post('/api/public/newsletter', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(publicFormAttempts, ip, 10, 15 * 60 * 1000)) {
    res.status(429).json({
      error: 'Too many subscription attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const sourcePage = sanitizeString(req.body?.sourcePage, 200) || '/';
  const lang = req.body?.lang === 'hi' ? 'hi' : 'en';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  if (!Array.isArray(db.newsletterSubscribers)) {
    db.newsletterSubscribers = [];
  }

  const existing = db.newsletterSubscribers.find((sub) => sub.email.toLowerCase() === email);
  if (existing) {
    res.status(200).json({ ok: true, alreadySubscribed: true });
    return;
  }

  const subscriber = {
    id: `sub-${crypto.randomUUID().slice(0, 8)}`,
    email,
    sourcePage,
    lang: lang as 'en' | 'hi',
    subscribedAt: new Date().toISOString(),
  };

  db.newsletterSubscribers.unshift(subscriber);
  addNotification(
    'enquiry',
    'New Newsletter Subscriber',
    `${email} subscribed via ${sourcePage}.`
  );
  saveDb(db);
  res.status(201).json({ ok: true, id: subscriber.id, alreadySubscribed: false });
});

app.post('/api/public/analytics/pageview', (req, res) => {
  const pagePath = sanitizeString(req.body?.path, 200) || '/';
  const rawDevice = req.body?.device;
  const device = rawDevice === 'mobile' || rawDevice === 'tablet' ? rawDevice : 'desktop';
  const referrer = sanitizeString(req.body?.referrer, 200) || 'Direct';
  const lang = req.body?.lang === 'hi' ? 'hi' : 'en';

  if (!pagePath.startsWith('/admin')) {
    db.pageViews.unshift({
      id: `pv-${crypto.randomUUID().slice(0, 8)}`,
      path: pagePath,
      device,
      referrer,
      lang,
      timestamp: new Date().toISOString(),
    });
    if (db.pageViews.length > 2000) {
      db.pageViews = db.pageViews.slice(0, 2000);
    }
    saveDb(db);
  }
  res.json({ ok: true });
});

// --- Protected Admin API Routes ---
app.get('/api/admin/bootstrap', requireAdminAuth, (req: AuthedRequest, res) => {
  const role: BillingStaffRole = req.adminRole || 'super_admin';
  const username = req.adminUser || db.admin.username;
  const displayName = req.adminDisplayName || db.founder?.name?.en || 'Hariom Kushwah';
  res.json({
    adminUsername: username,
    sessionUser: {
      username,
      displayName,
      role,
      permissions: getRolePermissions(role),
    },
    settings: db.settings,
    founder: db.founder,
    pages: db.pages,
    services: db.services,
    portfolio: db.portfolio,
    blog: db.blog,
    faqs: db.faqs,
    testimonials: db.testimonials,
    enquiries: db.enquiries,
    proposals: db.proposals,
    media: db.media,
    redirects: db.redirects,
    notifications: db.notifications,
    activityLogs: db.activityLogs,
    pageViews: db.pageViews,
    billing: sanitizeBillingForClient(ensureBillingStore(db)),
  });
});

// Pages CMS
app.put('/api/admin/pages/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.pages.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Page not found.' });
  const updated = {
    ...db.pages[idx],
    ...req.body,
    id: db.pages[idx].id,
    updatedAt: new Date().toISOString(),
  };
  db.pages[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_PAGE', 'Pages', `Updated page "${updated.title.en}"`, req);
  saveDb(db);
  res.json(updated);
});

// Services CRUD
app.post('/api/admin/services', requireAdminAuth, (req: AuthedRequest, res) => {
  const item: ServiceItem = {
    ...req.body,
    id: `srv-${crypto.randomUUID().slice(0, 8)}`,
    sortOrder: db.services.length + 1,
    updatedAt: new Date().toISOString(),
  };
  db.services.push(item);
  logActivity(req.adminUser || 'admin', 'CREATE_SERVICE', 'Services', `Added service "${item.title?.en}"`, req);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/services/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.services.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Service not found.' });
  const updated: ServiceItem = {
    ...db.services[idx],
    ...req.body,
    id: db.services[idx].id,
    updatedAt: new Date().toISOString(),
  };
  db.services[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_SERVICE', 'Services', `Updated service "${updated.title?.en}"`, req);
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/services/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const existing = db.services.find((s) => s.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Service not found.' });
  db.services = db.services.filter((s) => s.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_SERVICE', 'Services', `Deleted service "${existing.title?.en}"`, req);
  saveDb(db);
  res.json({ ok: true });
});

// Portfolio CRUD
app.post('/api/admin/portfolio', requireAdminAuth, (req: AuthedRequest, res) => {
  const item: PortfolioItem = {
    ...req.body,
    id: `port-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
  };
  db.portfolio.unshift(item);
  logActivity(req.adminUser || 'admin', 'CREATE_PORTFOLIO', 'Portfolio', `Added project "${item.title?.en}"`, req);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/portfolio/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.portfolio.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Portfolio project not found.' });
  const updated: PortfolioItem = { ...db.portfolio[idx], ...req.body, id: db.portfolio[idx].id };
  db.portfolio[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_PORTFOLIO', 'Portfolio', `Updated project "${updated.title?.en}"`, req);
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/portfolio/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const existing = db.portfolio.find((p) => p.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Project not found.' });
  db.portfolio = db.portfolio.filter((p) => p.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_PORTFOLIO', 'Portfolio', `Deleted project "${existing.title?.en}"`, req);
  saveDb(db);
  res.json({ ok: true });
});

// Blog CRUD
app.post('/api/admin/blog', requireAdminAuth, (req: AuthedRequest, res) => {
  const post: BlogPost = {
    ...req.body,
    id: `blog-${crypto.randomUUID().slice(0, 8)}`,
    publishedAt: req.body?.publishedAt || new Date().toISOString(),
  };
  db.blog.unshift(post);
  logActivity(req.adminUser || 'admin', 'CREATE_BLOG', 'Blog', `Created blog post "${post.title?.en}"`, req);
  saveDb(db);
  res.status(201).json(post);
});

app.put('/api/admin/blog/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.blog.findIndex((b) => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Blog post not found.' });
  const updated: BlogPost = { ...db.blog[idx], ...req.body, id: db.blog[idx].id };
  db.blog[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_BLOG', 'Blog', `Updated blog post "${updated.title?.en}"`, req);
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/blog/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const existing = db.blog.find((b) => b.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Blog post not found.' });
  db.blog = db.blog.filter((b) => b.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_BLOG', 'Blog', `Deleted blog post "${existing.title?.en}"`, req);
  saveDb(db);
  res.json({ ok: true });
});

// FAQs CRUD
app.post('/api/admin/faqs', requireAdminAuth, (req: AuthedRequest, res) => {
  const faq: FaqItem = {
    ...req.body,
    id: `faq-${crypto.randomUUID().slice(0, 8)}`,
    sortOrder: db.faqs.length + 1,
  };
  db.faqs.push(faq);
  logActivity(req.adminUser || 'admin', 'CREATE_FAQ', 'FAQ', `Added FAQ "${faq.question?.en}"`, req);
  saveDb(db);
  res.status(201).json(faq);
});

app.put('/api/admin/faqs/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.faqs.findIndex((f) => f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'FAQ not found.' });
  const updated: FaqItem = { ...db.faqs[idx], ...req.body, id: db.faqs[idx].id };
  db.faqs[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_FAQ', 'FAQ', `Updated FAQ "${updated.question?.en}"`, req);
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/faqs/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const existing = db.faqs.find((f) => f.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'FAQ not found.' });
  db.faqs = db.faqs.filter((f) => f.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_FAQ', 'FAQ', `Deleted FAQ "${existing.question?.en}"`, req);
  saveDb(db);
  res.json({ ok: true });
});

// Testimonials CRUD
app.post('/api/admin/testimonials', requireAdminAuth, (req: AuthedRequest, res) => {
  const item: TestimonialItem = {
    ...req.body,
    id: `test-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
  };
  db.testimonials.unshift(item);
  logActivity(req.adminUser || 'admin', 'CREATE_TESTIMONIAL', 'Testimonials', `Added testimonial from ${item.clientName}`, req);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/testimonials/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.testimonials.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Testimonial not found.' });
  const updated: TestimonialItem = { ...db.testimonials[idx], ...req.body, id: db.testimonials[idx].id };
  db.testimonials[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_TESTIMONIAL', 'Testimonials', `Updated testimonial (${updated.status})`, req);
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/testimonials/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const existing = db.testimonials.find((t) => t.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Testimonial not found.' });
  db.testimonials = db.testimonials.filter((t) => t.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_TESTIMONIAL', 'Testimonials', `Deleted testimonial from ${existing.clientName}`, req);
  saveDb(db);
  res.json({ ok: true });
});

// Enquiries CRM
app.put('/api/admin/enquiries/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.enquiries.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Enquiry not found.' });
  const updated: EnquiryItem = {
    ...db.enquiries[idx],
    ...req.body,
    id: db.enquiries[idx].id,
    updatedAt: new Date().toISOString(),
  };
  db.enquiries[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_ENQUIRY', 'Enquiries', `Updated ${updated.enquiryCode} -> ${updated.status}`, req);
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/enquiries/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const existing = db.enquiries.find((e) => e.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });
  db.enquiries = db.enquiries.filter((e) => e.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_ENQUIRY', 'Enquiries', `Deleted enquiry ${existing.enquiryCode}`, req);
  saveDb(db);
  res.json({ ok: true });
});

// Proposals CRUD
app.post('/api/admin/proposals', requireAdminAuth, (req: AuthedRequest, res) => {
  const now = new Date().toISOString();
  const proposal: ProposalItem = {
    ...req.body,
    id: `prop-${crypto.randomUUID().slice(0, 8)}`,
    proposalNumber: req.body?.proposalNumber || generateProposalNumber(),
    createdAt: now,
    updatedAt: now,
  };
  db.proposals.unshift(proposal);
  logActivity(req.adminUser || 'admin', 'CREATE_PROPOSAL', 'Proposals', `Created proposal ${proposal.proposalNumber}`, req);
  saveDb(db);
  res.status(201).json(proposal);
});

app.put('/api/admin/proposals/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.proposals.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Proposal not found.' });
  const updated: ProposalItem = {
    ...db.proposals[idx],
    ...req.body,
    id: db.proposals[idx].id,
    updatedAt: new Date().toISOString(),
  };
  db.proposals[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_PROPOSAL', 'Proposals', `Updated proposal ${updated.proposalNumber} (${updated.status})`, req);
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/proposals/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const existing = db.proposals.find((p) => p.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Proposal not found.' });
  db.proposals = db.proposals.filter((p) => p.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_PROPOSAL', 'Proposals', `Deleted proposal ${existing.proposalNumber}`, req);
  saveDb(db);
  res.json({ ok: true });
});

// Media Library (Validated Upload, Metadata Update, Replace, Delete)
app.post('/api/admin/media/upload', requireAdminAuth, (req: AuthedRequest, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const originalName = sanitizeString(req.body?.originalName, 160) || 'image';
  const category = (sanitizeString(req.body?.category, 40) || 'General') as MediaCategory;
  const folder = sanitizeString(req.body?.folder, 60) || category.toLowerCase();
  const altText = sanitizeString(req.body?.altText, 240);
  const caption = sanitizeString(req.body?.caption, 300);
  const description = sanitizeString(req.body?.description, 600);
  const width = Number(req.body?.width) || 0;
  const height = Number(req.body?.height) || 0;

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    res.status(400).json({ error: 'Invalid image upload payload.' });
    return;
  }

  const declaredMime = match[1];
  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, 'base64');

  if (buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image exceeds the 5 MB maximum upload size.' });
    return;
  }

  const detectedMime = detectImageTypeFromBuffer(buffer);
  if (!detectedMime || !ALLOWED_MIME_EXT[detectedMime] || detectedMime !== declaredMime) {
    res.status(400).json({ error: 'Unsupported or mismatched image format. Only JPEG, PNG, WebP, and GIF are permitted.' });
    return;
  }

  const ext = ALLOWED_MIME_EXT[detectedMime];
  const safeBase = originalName
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40) || 'media';
  const storedFilename = `${safeBase}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const targetPath = safeUploadPath(storedFilename);
  if (!targetPath) {
    res.status(400).json({ error: 'Invalid target filename.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);

  const item: MediaItem = {
    id: `media-${crypto.randomUUID().slice(0, 8)}`,
    filename: storedFilename,
    originalName,
    url: `/uploads/${storedFilename}`,
    category,
    folder,
    altText: altText || originalName,
    caption,
    description,
    mimeType: detectedMime,
    sizeBytes: buffer.length,
    width,
    height,
    uploadedAt: new Date().toISOString(),
    isBuiltin: false,
  };

  db.media.unshift(item);
  logActivity(req.adminUser || 'admin', 'UPLOAD_MEDIA', 'Media Library', `Uploaded ${storedFilename} (${category})`, req);
  saveDb(db);
  res.status(201).json(item);
});

app.put('/api/admin/media/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.media.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Media file not found.' });
  const current = db.media[idx];
  const updated: MediaItem = {
    ...current,
    originalName: sanitizeString(req.body?.originalName, 160) || current.originalName,
    category: (sanitizeString(req.body?.category, 40) as MediaCategory) || current.category,
    folder: sanitizeString(req.body?.folder, 60) || current.folder,
    altText: sanitizeString(req.body?.altText, 240),
    caption: sanitizeString(req.body?.caption, 300),
    description: sanitizeString(req.body?.description, 600),
  };
  db.media[idx] = updated;
  logActivity(req.adminUser || 'admin', 'UPDATE_MEDIA', 'Media Library', `Updated metadata for ${updated.filename}`, req);
  saveDb(db);
  res.json(updated);
});

app.put('/api/admin/media/:id/replace', requireAdminAuth, (req: AuthedRequest, res) => {
  const idx = db.media.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Media item not found.' });
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return res.status(400).json({ error: 'Invalid replacement image payload.' });

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    return res.status(400).json({ error: 'Image exceeds 5 MB limit.' });
  }
  const detectedMime = detectImageTypeFromBuffer(buffer);
  if (!detectedMime || !ALLOWED_MIME_EXT[detectedMime] || detectedMime !== match[1]) {
    return res.status(400).json({ error: 'Invalid image format. Only JPEG, PNG, WebP, GIF allowed.' });
  }

  const ext = ALLOWED_MIME_EXT[detectedMime];
  const newFilename = `replaced-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const targetPath = safeUploadPath(newFilename);
  if (!targetPath) return res.status(400).json({ error: 'Invalid filename.' });
  fs.writeFileSync(targetPath, buffer);

  const old = db.media[idx];
  if (!old.isBuiltin && old.url.startsWith('/uploads/')) {
    const oldPath = safeUploadPath(old.filename);
    if (oldPath && fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  const updated: MediaItem = {
    ...old,
    filename: newFilename,
    url: `/uploads/${newFilename}`,
    mimeType: detectedMime,
    sizeBytes: buffer.length,
    width: Number(req.body?.width) || old.width,
    height: Number(req.body?.height) || old.height,
    uploadedAt: new Date().toISOString(),
    isBuiltin: false,
  };
  db.media[idx] = updated;
  logActivity(req.adminUser || 'admin', 'REPLACE_MEDIA', 'Media Library', `Replaced media file ${old.filename} -> ${newFilename}`, req);
  saveDb(db);
  res.json(updated);
});

app.delete('/api/admin/media/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  const existing = db.media.find((m) => m.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Media item not found.' });
  if (!existing.isBuiltin && existing.url.startsWith('/uploads/')) {
    const filePath = safeUploadPath(existing.filename);
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  db.media = db.media.filter((m) => m.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_MEDIA', 'Media Library', `Deleted media ${existing.filename}`, req);
  saveDb(db);
  res.json({ ok: true });
});

// Founder & Site Settings
app.put('/api/admin/founder', requireAdminAuth, (req: AuthedRequest, res) => {
  const body = req.body || {};
  db.founder = {
    ...db.founder,
    ...body,
    name: { ...db.founder.name, ...(body.name || {}) },
    role: { ...db.founder.role, ...(body.role || {}) },
    headline: { ...db.founder.headline, ...(body.headline || {}) },
    bio: { ...db.founder.bio, ...(body.bio || {}) },
    vision: { ...db.founder.vision, ...(body.vision || {}) },
    mission: { ...db.founder.mission, ...(body.mission || {}) },
    location: { ...db.founder.location, ...(body.location || {}) },
    values: {
      en: Array.isArray(body.values?.en) ? body.values.en : db.founder.values.en,
      hi: Array.isArray(body.values?.hi) ? body.values.hi : db.founder.values.hi,
    },
    updatedAt: new Date().toISOString(),
  };
  logActivity(req.adminUser || 'admin', 'UPDATE_FOUNDER', 'Founder', 'Updated Founder profile details.', req);
  saveDb(db);
  res.json(db.founder);
});

app.put('/api/admin/settings', requireAdminAuth, (req: AuthedRequest, res) => {
  const body = req.body || {};
  db.settings = {
    ...db.settings,
    ...body,
    address: { ...db.settings.address, ...(body.address || {}) },
    businessHours: { ...db.settings.businessHours, ...(body.businessHours || {}) },
    socialLinks: { ...db.settings.socialLinks, ...(body.socialLinks || {}) },
    colors: { ...db.settings.colors, ...(body.colors || {}) },
    headerCtaText: { ...db.settings.headerCtaText, ...(body.headerCtaText || {}) },
    footerAbout: { ...db.settings.footerAbout, ...(body.footerAbout || {}) },
    seoDefaults: {
      ...db.settings.seoDefaults,
      ...(body.seoDefaults || {}),
      defaultDescription: {
        ...db.settings.seoDefaults.defaultDescription,
        ...(body.seoDefaults?.defaultDescription || {}),
      },
    },
    analytics: { ...db.settings.analytics, ...(body.analytics || {}) },
    security: { ...db.settings.security, ...(body.security || {}) },
  };
  logActivity(req.adminUser || 'admin', 'UPDATE_SETTINGS', 'Settings', 'Updated site configuration & branding.', req);
  saveDb(db);
  res.json(db.settings);
});

// Redirects CRUD
app.post('/api/admin/redirects', requireAdminAuth, (req: AuthedRequest, res) => {
  const fromPath = sanitizeString(req.body?.fromPath, 200);
  const toPath = sanitizeString(req.body?.toPath, 200);
  if (!fromPath.startsWith('/') || !toPath.startsWith('/')) {
    return res.status(400).json({ error: 'Both From Path and To Path must start with "/".' });
  }
  const rule: RedirectRule = {
    id: `red-${crypto.randomUUID().slice(0, 8)}`,
    fromPath,
    toPath,
    statusCode: req.body?.statusCode === 302 ? 302 : 301,
    active: true,
    createdAt: new Date().toISOString(),
  };
  db.redirects.unshift(rule);
  logActivity(req.adminUser || 'admin', 'CREATE_REDIRECT', 'SEO', `Added redirect ${fromPath} -> ${toPath}`, req);
  saveDb(db);
  res.status(201).json(rule);
});

app.delete('/api/admin/redirects/:id', requireAdminAuth, (req: AuthedRequest, res) => {
  db.redirects = db.redirects.filter((r) => r.id !== req.params.id);
  logActivity(req.adminUser || 'admin', 'DELETE_REDIRECT', 'SEO', `Deleted redirect rule ${req.params.id}`, req);
  saveDb(db);
  res.json({ ok: true });
});

// Notifications
app.post('/api/admin/notifications/mark-read', requireAdminAuth, (_req, res) => {
  db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
  saveDb(db);
  res.json({ ok: true });
});

// Security: Password Change & Backup Export
app.post('/api/admin/security/password', requireAdminAuth, (req: AuthedRequest, res) => {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode) {
    return res.status(400).json({
      error: 'ADMIN_PASSCODE environment secret is currently active. Update it in Settings -> Secrets.',
    });
  }
  if (!verifyPassword(currentPassword, db.admin.passwordHash, db.admin.salt)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  const { hash, salt } = hashPassword(newPassword);
  db.admin.passwordHash = hash;
  db.admin.salt = salt;
  db.admin.updatedAt = new Date().toISOString();
  logActivity(req.adminUser || 'admin', 'CHANGE_PASSWORD', 'Security', 'Admin password updated.', req);
  addNotification('security', 'Password Changed', 'Your admin password was changed successfully.');
  saveDb(db);
  res.json({ ok: true });
});

app.get('/api/admin/backup/export', requireAdminAuth, (req: AuthedRequest, res) => {
  logActivity(req.adminUser || 'admin', 'EXPORT_BACKUP', 'Security', 'Downloaded full CMS JSON backup.', req);
  saveDb(db);
  const safeExport = {
    exportedAt: new Date().toISOString(),
    settings: db.settings,
    founder: db.founder,
    pages: db.pages,
    services: db.services,
    portfolio: db.portfolio,
    blog: db.blog,
    faqs: db.faqs,
    testimonials: db.testimonials,
    enquiries: db.enquiries,
    proposals: db.proposals,
    media: db.media,
    redirects: db.redirects,
    billing: sanitizeBillingForClient(ensureBillingStore(db)),
    wedding: sanitizeWeddingForAdmin(ensureWeddingStore(db)),
  };
  res.setHeader('Content-Disposition', 'attachment; filename="hkcomputers-cms-backup.json"');
  res.json(safeExport);
});

// Register Billing, Invoice, Inventory, CRM & Business Management Routes
registerBillingRoutes(app, {
  getDb: () => db,
  saveDb,
  requireAdminAuth,
  logActivity,
  addNotification,
  sanitizeString,
  hashPassword,
});

// Register Digital Wedding Invitation Builder Routes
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

// --- Vite Dev Middleware / Production Static Serving ---
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const portArgIdx = process.argv.indexOf('--port');
  const cliPort = portArgIdx !== -1 ? Number(process.argv[portArgIdx + 1]) : NaN;
  const PORT = Number.isFinite(cliPort) && cliPort > 0 ? cliPort : Number(process.env.PORT) || 3000;

  const httpServer = http.createServer(app);

  if (!isProd) {
    let viteInstance: Awaited<ReturnType<typeof import('vite')['createServer']>> | null = null;
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const viteReady = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: {
            middlewareMode: true,
            hmr: hmrEnabled ? { server: httpServer } : false,
            watch: hmrEnabled ? undefined : null,
          },
          appType: 'spa',
        })
      )
      .then((vite) => {
        viteInstance = vite;
        return vite;
      });

    app.use(async (req, res, next) => {
      try {
        const vite = viteInstance ?? (await viteReady);
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });

    const shutdown = () => {
      viteInstance?.close().catch(() => {});
      httpServer.close(() => process.exit(0));
    };
    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`HK COMPUTERS server listening on http://0.0.0.0:${PORT}`);
    });
    await viteReady;
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`HK COMPUTERS server listening on http://0.0.0.0:${PORT}`);
    });
  }
}

startServer().catch((err) => {
  console.error('Failed to start HK COMPUTERS server:', err);
  process.exit(1);
});
