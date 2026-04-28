import express from 'express';
import cors from 'cors';
import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";
import { tripPlanSchema, generateTripPlan } from './services/tripPlan';
import { chatSchema, mockChatResponse, generateChatReply } from './services/chat';
import {
  createAnonUser,
  listVehicles,
  addVehicle,
  saveChecklist,
  getChecklist,
} from './db';
import { z } from 'zod';
import morgan from 'morgan';
import pkg from '../package.json';
import { createAnonSession, getSession } from './auth';

const app = express();

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  integrations: [
    nodeProfilingIntegration(),
  ],
  tracesSampleRate: 1.0,
  profilesSampleRate: 1.0,
});

app.use(cors());
app.use(express.json());
app.use(morgan('tiny'));

const rateWindowMs = 60_000;
const rateLimit = 60;
const hits = new Map<string, { count: number; ts: number }>();

// Cleanup task to prevent memory leaks from old IPs
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of hits.entries()) {
    if (now - entry.ts > rateWindowMs * 2) {
      hits.delete(ip);
    }
  }
}, 300_000); // Every 5 minutes

app.use((req, res, next) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const entry = hits.get(ip) ?? { count: 0, ts: now };
  
  if (now - entry.ts > rateWindowMs) {
    entry.count = 0;
    entry.ts = now;
  }
  
  entry.count += 1;
  hits.set(ip, entry);
  
  if (entry.count > rateLimit) {
    return res.status(429).json({ error: 'rate_limited' });
  }
  next();
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', version: pkg.version });
});

const vehicleSchema = z.object({
  label: z.string().min(1),
  type: z.string().min(1),
  fuel: z.string().min(1),
  plate: z.string().optional().or(z.literal('')).transform((v) => (v === '' ? undefined : v)),
});

const checklistSchema = z.object({
  vehicleId: z.string().optional(),
  items: z.any(),
});

app.post('/auth/anon', async (_req, res) => {
  const session = await createAnonSession();
  res.json(session);
});

const getUserId = async (req: express.Request) => {
  const bearer = req.headers.authorization?.split('Bearer ')[1] || '';
  const session = await getSession(bearer);
  return session?.userId;
};

app.get('/vehicles', async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: 'missing_user' });
  const vehicles = await listVehicles(userId);
  res.json({ vehicles });
});

app.post('/vehicles', async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: 'missing_user' });
  const parsed = vehicleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_request', details: parsed.error.issues });
  const vehicle = await addVehicle(userId, { ...parsed.data, plate: parsed.data.plate ?? null });
  res.json({ vehicle });
});

app.get('/checklist', async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: 'missing_user' });
  const vehicleId = req.query.vehicleId ? String(req.query.vehicleId) : undefined;
  const checklist = await getChecklist(userId, vehicleId);
  res.json({ checklist });
});

app.post('/checklist', async (req, res) => {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: 'missing_user' });
  const parsed = checklistSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_request', details: parsed.error.issues });
  const saved = await saveChecklist(userId, parsed.data.vehicleId, parsed.data.items);
  res.json({ checklist: saved });
});

app.post('/trip-plan', (req, res) => {
  const parsed = tripPlanSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'invalid_request', details: parsed.error.issues });
  }
  const plan = generateTripPlan(parsed.data);
  res.json(plan);
});

app.post('/chat', (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'invalid_request', details: parsed.error.issues });
  }
  generateChatReply(parsed.data.messages, parsed.data.input)
    .then((reply) => res.json({ message: reply }))
    .catch(() => res.json({ message: mockChatResponse(parsed.data.messages, parsed.data.input) }));
});

Sentry.setupExpressErrorHandler(app);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unexpected error', err);
  res.status(500).json({ error: 'internal_error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`MRE SafeRoad backend running on http://localhost:${PORT}`);
});
