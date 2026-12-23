import { randomBytes } from 'node:crypto';
import { Notification } from '../models/index.js';
import { emitSync } from './realtime.js';
import { sendAlertEmail } from './mailer.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const bad = (message) => new HttpError(400, message);
export const forbidden = (message = 'Not allowed.') => new HttpError(403, message);
export const notFound = (message = 'Not found.') => new HttpError(404, message);

/** Wrap an async route handler so rejected promises reach the error middleware. */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Accept a client-generated id (so optimistic UI updates stay stable) if it looks sane, else make one. */
const ID_RE = /^[a-z]{1,6}-[a-z0-9]{4,12}$/;
export const newId = (prefix, clientId) =>
  typeof clientId === 'string' && ID_RE.test(clientId) ? clientId : `${prefix}-${randomBytes(5).toString('hex')}`;

// ---------- input cleaning ----------
export const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
export const strArr = (v, limit = 50, max = 100) =>
  Array.isArray(v) ? v.map((x) => str(x, max)).filter(Boolean).slice(0, limit) : [];
export const oneOf = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);

/** Normalizes user-entered URLs (e.g. `github.com/user`, `@user`, or `user/repo`) so links never 404 as relative paths. */
export function normalizeExternalUrl(v, { github = false, max = 300 } = {}) {
  let raw = str(v, max);
  if (!raw) return '';
  if (/^(javascript|data|vbscript):/i.test(raw)) return '';
  if (github) {
    const clean = raw.replace(/^@+/, '');
    if (/^[a-z0-9](?:[a-z0-9-]{0,38})(?:\/[a-z0-9._-]+)?$/i.test(clean)) {
      return `https://github.com/${clean}`.slice(0, max);
    }
    if (/^(www\.)?github\.com\//i.test(clean)) {
      return `https://${clean.replace(/^www\./i, '')}`.slice(0, max);
    }
  }
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(raw)) return `https://${raw}`.slice(0, max);
  return raw;
}

/** Mongo lean doc -> client JSON: _id becomes id. */
export const out = (doc) => {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
};

const TAB = { mentions: 'Mentions', messages: 'Messages' };
const EMAIL_SUBJECT = {
  jobs: 'CareerUp Job Alert',
  events: 'CareerUp Arena & Event Update',
  requests: 'New CareerUp Connection Request',
  messages: 'New Direct Message on CareerUp',
};

export async function notify(userId, type, text) {
  const clean = str(text, 300);
  const doc = await Notification.create({
    _id: newId('n'),
    userId,
    type,
    tab: TAB[type] ?? 'Updates',
    text: clean,
  });
  emitSync([userId]);
  if (EMAIL_SUBJECT[type]) {
    void sendAlertEmail(userId, EMAIL_SUBJECT[type], clean);
  }
  return doc;
}
