const path = require('node:path');
// Load backend/.env regardless of the process working directory (Vercel functions run from the project root).
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const ExcelJS = require('exceljs');
const createClient = require('../prisma/client');
const { getDatabaseConfig } = require('../prisma/client');

const prisma = createClient();

// TEMP-DEMO(sqlite): emulate Json fields stored as TEXT (see schema).
// Remove this middleware when reverting to postgresql + Json columns.
const JSON_TEXT_FIELDS = { Question: ['options'], Answer: ['answerValue'] };
const toText = (v) => (v === null || v === undefined ? v : typeof v === 'string' ? v : JSON.stringify(v));
const fromText = (v) => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return v; } };
prisma.$use(async (params, next) => {
  const fields = JSON_TEXT_FIELDS[params.model];
  if (fields && params.args) {
    const targets = [params.args.data, params.args.create, params.args.update].filter(Boolean);
    for (const d of targets) for (const f of fields) if (d[f] !== undefined) d[f] = toText(d[f]);
  }
  const result = await next(params);
  if (fields && result) {
    const rows = Array.isArray(result) ? result : [result];
    for (const row of rows) if (row && typeof row === 'object') for (const f of fields) if (row[f] !== undefined) row[f] = fromText(row[f]);
  }
  return result;
});
const app = express();
const PORT = process.env.PORT || 4000;
if (getDatabaseConfig().kind === 'postgres' && (process.env.JWT_SECRET?.length ?? 0) < 32) {
  throw new Error('Set a JWT_SECRET of at least 32 characters for the hosted database.');
}
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const REQUIRE_IDENTITY = (process.env.REQUIRE_IDENTITY || 'false').toLowerCase() === 'true';

app.use(cors());
app.use(express.json({ limit: '256kb' }));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(morgan('tiny'));
app.set('trust proxy', 1);

const publicLimiter = rateLimit({ windowMs: 60 * 1000, max: 120 });
app.use('/api/consent', publicLimiter);
app.use('/api/answers', publicLimiter);

function hashIp(ip) {
  return crypto.createHash('sha256').update(String(ip || '') + JWT_SECRET).digest('hex').slice(0, 32);
}

// ---------- Public ----------

const frontend = process.env.FRONTEND_DIST ? path.resolve(process.env.FRONTEND_DIST) : null;
if (frontend) app.use(express.static(frontend));

app.get('/', (req, res) => res.json({
  name: 'COSMOKAP Survey API',
  status: 'running',
  app: 'http://localhost:5173',
  endpoints: ['GET /api/health', 'GET /api/consent/active', 'POST /api/consent', 'GET /api/questions/active', 'POST /api/answers'],
}));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/ready', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false });
  }
});

app.get('/api/consent/active', async (req, res) => {
  const doc = await prisma.consentText.findFirst({ where: { isActive: true }, orderBy: { version: 'desc' } });
  if (!doc) return res.status(404).json({ error: 'No active consent text' });
  res.json({ ...doc, requireIdentity: REQUIRE_IDENTITY });
});

app.post('/api/consent', async (req, res) => {
  const { participantName, participantAge, contact, agreed } = req.body || {};
  if (!agreed) return res.status(400).json({ error: 'Consent must be agreed to proceed' });
  if (REQUIRE_IDENTITY && !participantName) return res.status(400).json({ error: 'Name is required' });
  const doc = await prisma.consentText.findFirst({ where: { isActive: true }, orderBy: { version: 'desc' } });
  if (!doc) return res.status(500).json({ error: 'No active consent configured' });
  const sessionId = uuidv4();
  const row = await prisma.consentResponse.create({
    data: {
      sessionId,
      participantName: participantName || null,
      participantAge: participantAge || null,
      contact: contact || null,
      consentTextId: doc.id,
      ipHash: hashIp(req.ip),
    },
  });
  res.json({ sessionId, consentResponseId: row.id, setVersion: 1 });
});

app.get('/api/questions/active', async (req, res) => {
  const questions = await prisma.question.findMany({ where: { isActive: true }, orderBy: { orderIndex: 'asc' } });
  res.json(questions);
});

app.post('/api/answers', async (req, res) => {
  const { sessionId, questionId, answerValue } = req.body || {};
  if (!sessionId || !questionId) return res.status(400).json({ error: 'sessionId and questionId required' });
  const session = await prisma.consentResponse.findUnique({ where: { sessionId } });
  if (!session) return res.status(404).json({ error: 'Unknown session' });
  if (session.completed) return res.status(400).json({ error: 'Session already completed' });
  const row = await prisma.answer.upsert({
    where: { sessionId_questionId: { sessionId, questionId } },
    update: { answerValue: answerValue ?? null },
    create: { sessionId, questionId, answerValue: answerValue ?? null },
  });
  res.json(row);
});

app.get('/api/sessions/:sessionId/answers', async (req, res) => {
  const answers = await prisma.answer.findMany({ where: { sessionId: req.params.sessionId } });
  res.json(answers);
});

app.post('/api/sessions/:sessionId/complete', async (req, res) => {
  const { sessionId } = req.params;
  const session = await prisma.consentResponse.findUnique({ where: { sessionId } });
  if (!session) return res.status(404).json({ error: 'Unknown session' });
  const updated = await prisma.consentResponse.update({
    where: { sessionId },
    data: { completed: true, completedAt: new Date() },
  });
  res.json(updated);
});

// ---------- Auth ----------

function auth(requiredRole) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Missing token' });
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = payload;
      if (requiredRole === 'super_admin' && payload.role !== 'super_admin')
        return res.status(403).json({ error: 'Super admin only' });
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
}

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  try {
    // Accept the full email or just the username part before @ (e.g. "admin").
    const needle = String(email).trim().toLowerCase();
    const user = needle.includes('@')
      ? await prisma.adminUser.findFirst({ where: { email: needle } })
      : await prisma.adminUser.findFirst({ where: { email: { startsWith: `${needle}@` } } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, email: user.email, role: user.role });
  } catch (e) {
    console.error('login error:', e.message);
    res.status(503).json({ error: 'Sign-in service is unavailable. Please try again shortly.' });
  }
});

// One-time bootstrap for the hosted database. Requires BOOTSTRAP_SECRET on Vercel.
const bootstrapLimiter = rateLimit({ windowMs: 60 * 1000, max: 10 });
app.post('/api/bootstrap', bootstrapLimiter, async (req, res) => {
  const secret = process.env.BOOTSTRAP_SECRET;
  if (!secret || String(req.header('x-bootstrap-secret') || '') !== secret) {
    return res.status(404).json({ error: 'Not found' });
  }
  try {
    const { ensureTables } = require('../prisma/setup-tables');
    await ensureTables(prisma);
    const { seedDatabase } = require('../prisma/seed');
    const info = await seedDatabase();
    res.json({ ok: true, ...info });
  } catch (e) {
    console.error('bootstrap error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/me', auth(), (req, res) => res.json(req.user));

// ---------- Admin: responses ----------

app.get('/api/admin/responses', auth(), async (req, res) => {
  const { from, to, status } = req.query;
  const where = {};
  if (from || to) {
    where.agreedAt = {};
    if (from) where.agreedAt.gte = new Date(from);
    if (to) where.agreedAt.lte = new Date(to);
  }
  if (status === 'completed') where.completed = true;
  if (status === 'in-progress') where.completed = false;

  const sessions = await prisma.consentResponse.findMany({ where, orderBy: { agreedAt: 'desc' }, take: 500 });
  const sessionIds = sessions.map((s) => s.sessionId);
  const counts = await prisma.answer.groupBy({ by: ['sessionId'], where: { sessionId: { in: sessionIds } }, _count: { _all: true } });
  const countMap = Object.fromEntries(counts.map((c) => [c.sessionId, c._count._all]));
  const totalQ = await prisma.question.count({ where: { isActive: true } });
  res.json(sessions.map((s) => ({
    ...s,
    answerCount: countMap[s.sessionId] || 0,
    totalQuestions: totalQ,
    completionPct: totalQ ? Math.round(((countMap[s.sessionId] || 0) / totalQ) * 100) : 0,
  })));
});

app.get('/api/admin/responses/:sessionId', auth(), async (req, res) => {
  const { sessionId } = req.params;
  const consent = await prisma.consentResponse.findUnique({ where: { sessionId } });
  if (!consent) return res.status(404).json({ error: 'Not found' });
  const answers = await prisma.answer.findMany({ where: { sessionId } });
  const qIds = answers.map((a) => a.questionId);
  const questions = await prisma.question.findMany({ where: { id: { in: qIds } } });
  const qMap = Object.fromEntries(questions.map((q) => [q.id, q]));
  // also fetch full active set for display order
  const fullSet = await prisma.question.findMany({ orderBy: { orderIndex: 'asc' } });
  res.json({ consent, answers: answers.map((a) => ({ ...a, question: qMap[a.questionId] || null })), questionSet: fullSet });
});

app.get('/api/admin/export', auth(), async (req, res) => {
  const format = (req.query.format || 'csv').toLowerCase();
  const sessions = await prisma.consentResponse.findMany({ orderBy: { agreedAt: 'desc' }, take: 1000 });
  const allAnswers = await prisma.answer.findMany({ where: { sessionId: { in: sessions.map((s) => s.sessionId) } } });
  const questions = await prisma.question.findMany({ orderBy: { orderIndex: 'asc' } });
  const ansBySession = {};
  for (const a of allAnswers) {
    ansBySession[a.sessionId] = ansBySession[a.sessionId] || {};
    ansBySession[a.sessionId][a.questionId] = Array.isArray(a.answerValue) ? a.answerValue.join('|') : String(a.answerValue ?? '');
  }
  const header = ['sessionId', 'name', 'age', 'contact', 'agreedAt', 'completed', 'completedAt', ...questions.map((q) => `Q${q.orderIndex + 1}: ${q.questionText.slice(0, 60)}`)];
  const rows = sessions.map((s) => [
    s.sessionId, s.participantName || '', s.participantAge || '', s.contact || '',
    s.agreedAt.toISOString(), s.completed ? 'yes' : 'no', s.completedAt ? s.completedAt.toISOString() : '',
    ...questions.map((q) => (ansBySession[s.sessionId] || {})[q.id] || ''),
  ]);

  if (format === 'xlsx') {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('responses');
    ws.addRow(header);
    rows.forEach((r) => ws.addRow(r));
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="responses.xlsx"');
    await wb.xlsx.write(res);
    return res.end();
  }
  // csv
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [header.map(esc).join(',')].concat(rows.map((r) => r.map(esc).join(','))).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="responses.csv"');
  res.send(csv);
});

app.get('/api/admin/stats', auth(), async (req, res) => {
  const questions = await prisma.question.findMany({ where: { isActive: true }, orderBy: { orderIndex: 'asc' } });
  const answers = await prisma.answer.findMany({ where: { questionId: { in: questions.map((q) => q.id) } } });
  const dist = {};
  for (const a of answers) {
    dist[a.questionId] = dist[a.questionId] || {};
    const vals = Array.isArray(a.answerValue) ? a.answerValue : [a.answerValue];
    for (const v of vals) {
      const k = String(v ?? '—');
      dist[a.questionId][k] = (dist[a.questionId][k] || 0) + 1;
    }
  }
  res.json({ totalSessions: await prisma.consentResponse.count(), completed: await prisma.consentResponse.count({ where: { completed: true } }), perQuestion: dist, questions });
});

// ---------- Admin: question CRUD (super_admin) ----------

app.get('/api/admin/questions', auth(), async (req, res) => {
  const qs = await prisma.question.findMany({ orderBy: { orderIndex: 'asc' } });
  res.json(qs);
});

app.post('/api/admin/questions', auth('super_admin'), async (req, res) => {
  const { sectionLabel, questionText, questionType, options, isRequired, isActive } = req.body || {};
  if (!questionText) return res.status(400).json({ error: 'questionText required' });
  const max = await prisma.question.aggregate({ _max: { orderIndex: true } });
  const q = await prisma.question.create({
    data: {
      sectionLabel: sectionLabel || 'General',
      orderIndex: (max._max.orderIndex ?? -1) + 1,
      questionText,
      questionType: questionType || 'single_choice',
      options: options ?? null,
      isRequired: isRequired !== false,
      isActive: isActive !== false,
      setVersion: 1,
    },
  });
  res.json(q);
});

app.put('/api/admin/questions/reorder', auth('super_admin'), async (req, res) => {
  const { ids } = req.body || {};
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids array required' });
  // bump setVersion for data integrity note: keep same version but record order
  for (let i = 0; i < ids.length; i++) {
    await prisma.question.update({ where: { id: ids[i] }, data: { orderIndex: i } });
  }
  const qs = await prisma.question.findMany({ orderBy: { orderIndex: 'asc' } });
  res.json(qs);
});

app.put('/api/admin/questions/:id', auth('super_admin'), async (req, res) => {
  const { sectionLabel, orderIndex, questionText, questionType, options, isRequired, isActive } = req.body || {};
  const q = await prisma.question.update({
    where: { id: req.params.id },
    data: {
      ...(sectionLabel !== undefined && { sectionLabel }),
      ...(orderIndex !== undefined && { orderIndex }),
      ...(questionText !== undefined && { questionText }),
      ...(questionType !== undefined && { questionType }),
      ...(options !== undefined && { options }),
      ...(isRequired !== undefined && { isRequired }),
      ...(isActive !== undefined && { isActive }),
    },
  });
  res.json(q);
});

app.delete('/api/admin/questions/:id', auth('super_admin'), async (req, res) => {
  await prisma.question.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

app.get('/api/admin/consent-text', auth(), async (req, res) => {
  const docs = await prisma.consentText.findMany({ orderBy: { version: 'desc' } });
  res.json(docs);
});

app.put('/api/admin/consent-text', auth('super_admin'), async (req, res) => {
  const { content } = req.body || {};
  if (!content) return res.status(400).json({ error: 'content required' });
  const latest = await prisma.consentText.findFirst({ orderBy: { version: 'desc' } });
  const next = await prisma.consentText.create({ data: { version: (latest?.version || 0) + 1, content, isActive: true } });
  if (latest) await prisma.consentText.update({ where: { id: latest.id }, data: { isActive: false } });
  // reactivate new one (it already is active)
  res.json(next);
});

if (frontend) {
  app.get('*', (req, res, next) => {
    if (/^\/api(?:\/|$)/.test(req.path) || path.extname(req.path) || !req.accepts('html')) return next();
    res.sendFile(path.join(frontend, 'index.html'));
  });
}

if (require.main === module) {
  app.listen(PORT, process.env.HOST, () => console.log(`Backend listening on :${PORT} (REQUIRE_IDENTITY=${REQUIRE_IDENTITY})`));
}

module.exports = app;




