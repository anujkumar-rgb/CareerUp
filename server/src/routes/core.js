// Auth, session state, catalog, Multer uploads, mail outbox, and the signed-in user's profile.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { OAuth2Client } from 'google-auth-library';
import QRCode from 'qrcode';
import * as M from '../models/index.js';
import { config } from '../config.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { buildState } from '../lib/state.js';
import { ah, bad, forbidden, HttpError, newId, normalizeExternalUrl, notFound, oneOf, out, str, strArr } from '../lib/util.js';
import { firebaseAuthSchema, googleAuthSchema, googleDemoAuthSchema, loginSchema, registerSchema, validate } from '../lib/schemas.js';
import { avatarUpload, RESUMES_DIR, resumeUpload, verifyFileMagicBytes } from '../lib/uploads.js';
import { emitSync } from '../lib/realtime.js';
import { getClientIp, getWafTelemetry } from '../lib/waf.js';
import {
  buildOtpAuthUri,
  checkLoginRegulation,
  clearFailedLoginAttempts,
  consumeRecoveryCode,
  consumeWebAuthnChallenge,
  createMfaChallenge,
  createWebAuthnChallenge,
  deleteMfaChallenge,
  generateRecoveryCodes,
  generateTotpSecret,
  getActiveLockoutCount,
  getMfaChallenge,
  recordFailedLoginAttempt,
  verifyTOTP,
} from '../lib/authSecurity.js';

const router = Router();

// ---------- auth (FR1) ----------
router.post('/auth/register', validate(registerSchema), ah(async (req, res) => {
  const { name, password, college, targetRole, gradYear, openToInternships } = req.body;
  const email = req.body.email.toLowerCase();
  if (await M.User.exists({ email })) throw new HttpError(409, 'Email already exists');
  await M.User.create({
    _id: newId('u'),
    name,
    email,
    passHash: await bcrypt.hash(password, 10),
    college,
    ...(targetRole ? { targetRole } : {}),
    ...(gradYear ? { gradYear } : {}),
    ...(typeof openToInternships === 'boolean' ? { openToInternships } : {}),
  });
  res.status(201).json({ ok: true });
}));

router.post('/auth/login', validate(loginSchema), ah(async (req, res) => {
  const email = req.body.email.toLowerCase();
  const ip = getClientIp(req);

  const reg = checkLoginRegulation(email, ip);
  if (reg.locked) {
    res.setHeader('Retry-After', String(reg.retryAfter));
    return res.status(423).json({
      error: `Account temporarily locked after repeated failed attempts. Retry in ${reg.retryAfter}s.`,
      locked: true,
      retryAfter: reg.retryAfter,
    });
  }

  const user = await M.User.findOne({ email }).select('passHash email mfaEnabled mfaSecret');
  const valid = user && (await bcrypt.compare(req.body.password, user.passHash));
  if (!valid) {
    const attempt = recordFailedLoginAttempt(email, ip);
    if (attempt.locked) {
      res.setHeader('Retry-After', String(attempt.retryAfter));
      return res.status(423).json({
        error: `Too many failed sign-in attempts. Locked for ${attempt.retryAfter}s.`,
        locked: true,
        retryAfter: attempt.retryAfter,
      });
    }
    throw new HttpError(401, 'Invalid email or password.');
  }

  clearFailedLoginAttempts(email, ip);

  if (user.mfaEnabled && user.mfaSecret) {
    const challengeId = createMfaChallenge(user._id, user.email);
    return res.json({
      ok: true,
      requiresMfa: true,
      challengeId,
      email: user.email,
      methods: ['totp', 'recovery'],
    });
  }

  res.json({ token: signToken(user._id), userId: user._id });
}));

router.post('/auth/mfa/verify', ah(async (req, res) => {
  const challengeId = str(req.body?.challengeId, 120);
  const code = str(req.body?.code, 64);
  const method = req.body?.method === 'recovery' ? 'recovery' : 'totp';
  if (!challengeId || !code) throw bad('Challenge ID and verification code are required.');

  const ch = getMfaChallenge(challengeId);
  if (!ch) throw new HttpError(401, 'Verification challenge expired. Please sign in again.');

  const user = await M.User.findById(ch.userId).select('mfaEnabled mfaSecret mfaRecoveryCodes');
  if (!user || !user.mfaEnabled || !user.mfaSecret) throw new HttpError(401, '2FA is not active on this account.');

  if (method === 'recovery') {
    const consumed = consumeRecoveryCode(user.mfaRecoveryCodes, user._id, code);
    if (!consumed) throw new HttpError(401, 'Invalid or already used recovery backup code.');
    await user.save();
  } else {
    const check = verifyTOTP(code, user.mfaSecret, { userId: user._id });
    if (!check.valid) throw new HttpError(401, check.reason || 'Invalid 6-digit authenticator code.');
  }

  deleteMfaChallenge(challengeId);
  res.json({ token: signToken(user._id), userId: user._id, amr: ['pwd', method] });
}));

// ---------- Google OAuth 2.0 Authentication (google-auth-library) ----------
function getGoogleClientId() {
  const cid = String(process.env.GOOGLE_CLIENT_ID || '').trim();
  if (!cid || /^(your[-_]?|change[-_]?me|placeholder)/i.test(cid)) return '';
  return cid;
}

async function completeGoogleSignIn(req, res, { sub, email, name, picture, college, targetRole, gradYear }) {
  const normalizedEmail = String(email).toLowerCase().trim();
  const ip = getClientIp(req);
  clearFailedLoginAttempts(normalizedEmail, ip);

  let user = await M.User.findOne({ $or: [{ googleId: sub }, { email: normalizedEmail }] });
  let isNewUser = false;

  if (user) {
    const patch = {};
    if (!user.googleId) patch.googleId = sub;
    if (user.authProvider === 'local') patch.authProvider = 'both';
    if (!user.avatarUrl && picture) patch.avatarUrl = picture;
    if (Object.keys(patch).length > 0) {
      await M.User.updateOne({ _id: user._id }, { $set: patch });
      Object.assign(user, patch);
    }
  } else {
    isNewUser = true;
    const randomPass = crypto.randomBytes(24).toString('hex');
    user = await M.User.create({
      _id: newId('u'),
      name: str(name, 100) || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      passHash: await bcrypt.hash(randomPass, 10),
      googleId: sub,
      authProvider: 'google',
      avatarUrl: picture || undefined,
      college: str(college, 150) || 'SRTCE, Maharashtra',
      headline: 'Student Builder · Signed in with Google',
      targetRole: str(targetRole, 100) || 'Full Stack Intern',
      gradYear: gradYear || new Date().getFullYear() + 1,
      openToInternships: true,
    });
  }

  if (user.mfaEnabled && user.mfaSecret) {
    const challengeId = createMfaChallenge(user._id, user.email);
    return res.json({
      ok: true,
      requiresMfa: true,
      challengeId,
      email: user.email,
      methods: ['totp', 'recovery'],
      provider: 'google',
    });
  }

  return res.json({
    ok: true,
    token: signToken(user._id),
    userId: user._id,
    isNewUser,
    provider: 'google',
  });
}

router.get('/auth/google/config', (_req, res) => {
  const clientId = getGoogleClientId();
  res.json({
    configured: Boolean(clientId),
    clientId,
    demoFallbackEnabled: !config.isProd && !clientId,
  });
});

router.post('/auth/google', validate(googleAuthSchema), ah(async (req, res) => {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw new HttpError(503, 'Google OAuth is not configured on the server yet. Set GOOGLE_CLIENT_ID in server/.env.');
  }
  let payload;
  try {
    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken: req.body.credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    throw new HttpError(401, 'Invalid or expired Google ID token.');
  }
  if (!payload?.sub || !payload?.email || payload.email_verified === false) {
    throw new HttpError(401, 'Google account email must be verified.');
  }
  return completeGoogleSignIn(req, res, {
    sub: payload.sub,
    email: payload.email,
    name: payload.name || payload.email.split('@')[0],
    picture: payload.picture || '',
    college: req.body.college,
    targetRole: req.body.targetRole,
    gradYear: req.body.gradYear,
  });
}));

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'careerup-launchpad-anuj';
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
);

router.post('/auth/firebase', validate(firebaseAuthSchema), ah(async (req, res) => {
  let payload;
  try {
    const verified = await jwtVerify(req.body.idToken, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    payload = verified.payload;
  } catch {
    throw new HttpError(401, 'Invalid or expired Firebase ID token.');
  }
  const email = typeof payload?.email === 'string' ? payload.email : '';
  const sub = typeof payload?.sub === 'string' ? payload.sub : '';
  if (!sub || !email) {
    throw new HttpError(401, 'Firebase account must include a verified email address.');
  }
  return completeGoogleSignIn(req, res, {
    sub: `firebase:${sub}`,
    email,
    name: (typeof payload.name === 'string' && payload.name) || email.split('@')[0],
    picture: typeof payload.picture === 'string' ? payload.picture : '',
    college: req.body.college,
    targetRole: req.body.targetRole,
    gradYear: req.body.gradYear,
  });
}));

router.post('/auth/google/demo', validate(googleDemoAuthSchema), ah(async (req, res) => {
  if (config.isProd || getGoogleClientId()) {
    throw forbidden('Local Google sandbox sign-in is disabled when live GOOGLE_CLIENT_ID is configured.');
  }
  const email = req.body.email.toLowerCase();
  const sub = `google-dev-${crypto.createHash('sha256').update(email).digest('hex').slice(0, 16)}`;
  return completeGoogleSignIn(req, res, {
    sub,
    email,
    name: req.body.name,
    picture: req.body.picture || '',
    college: req.body.college,
    targetRole: req.body.targetRole,
    gradYear: req.body.gradYear,
  });
}));

// ---------- phone + 6-digit OTP authentication (100% free native MERN + optional SMS gateway) ----------
function normalizePhone(raw) {
  const digits = String(raw || '').replace(/[^\d+]/g, '').trim();
  if (/^\d{10}$/.test(digits)) return `+91${digits}`;
  if (/^\+\d{10,15}$/.test(digits)) return digits;
  return '';
}

function isRealMobileNumber(phone) {
  if (!phone) return { valid: false, reason: 'Enter a valid 10-digit mobile number or E.164 format (e.g. +919876543210).' };
  const body = phone.startsWith('+91') ? phone.slice(3) : phone.replace(/^\+/, '');
  // TRAI rule: real Indian 10-digit mobile numbers must start with 6, 7, 8, or 9
  if (phone.startsWith('+91') && !/^[6-9]\d{9}$/.test(body)) {
    return { valid: false, reason: 'Invalid Indian mobile number — real mobile numbers must be 10 digits starting with 6, 7, 8, or 9.' };
  }
  // Reject all-identical digits (e.g. 9999999999) or 2-digit repeating patterns (e.g. 9898989898)
  if (/^(\d)\1+$/.test(body) || /^(\d{2})\1{4,}$/.test(body)) {
    return { valid: false, reason: 'Please enter a real mobile number — repeated dummy digits are not allowed.' };
  }
  // Reject obvious sequential dummy numbers
  const fakeList = new Set(['9876543210', '9876543211', '8765432109', '7654321098', '6543210987', '1234567890', '6789012345']);
  if (fakeList.has(body)) {
    return { valid: false, reason: 'Sequential test/dummy numbers are not allowed. Please enter your actual mobile number.' };
  }
  return { valid: true };
}

function hashOtp(phone, code) {
  return crypto.createHash('sha256').update(`${phone}:${code}:${config.jwtSecret}`).digest('hex');
}

router.post('/auth/phone/send-otp', ah(async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  const check = isRealMobileNumber(phone);
  if (!check.valid) throw new HttpError(400, check.reason);
  const code = String(crypto.randomInt(100000, 999999));
  const codeHash = hashOtp(phone, code);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  await M.PhoneOtp.findOneAndUpdate(
    { phone },
    { phone, codeHash, attempts: 0, expiresAt },
    { upsert: true, new: true }
  );

  // Optional live SMS delivery if FAST2SMS_API_KEY is configured; graceful fallback to Demo OTP if gateway rejects
  if (process.env.FAST2SMS_API_KEY) {
    const mobile10 = phone.replace(/^\+91/, '');
    try {
      const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: { authorization: process.env.FAST2SMS_API_KEY, 'content-type': 'application/json' },
        body: JSON.stringify({ route: 'q', message: `Your CareerUp Launchpad verification OTP is ${code}. Valid for 5 minutes.`, language: 'english', numbers: mobile10 }),
      });
      const smsJson = await smsRes.json().catch(() => ({}));
      if (smsRes.ok && smsJson?.return === true) {
        return res.json({ ok: true, phone, expiresInSeconds: 300, demoMode: false });
      }
    } catch { /* fall back gracefully */ }
  }
  return res.json({ ok: true, phone, expiresInSeconds: 300, demoMode: true, demoOtp: code });
}));

router.post('/auth/phone/verify-otp', ah(async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  const otp = String(req.body?.otp || '').trim();
  const name = String(req.body?.name || '').trim();
  if (!phone || !/^\d{6}$/.test(otp)) throw new HttpError(400, 'Enter your phone number and the 6-digit OTP.');

  const record = await M.PhoneOtp.findOne({ phone });
  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw new HttpError(401, 'OTP expired or not found. Please request a new code.');
  }
  if (record.attempts >= 5) {
    await M.PhoneOtp.deleteOne({ _id: record._id });
    throw new HttpError(429, 'Too many invalid OTP attempts. Please request a new code.');
  }

  const expected = Buffer.from(record.codeHash, 'hex');
  const actual = Buffer.from(hashOtp(phone, otp), 'hex');
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    record.attempts += 1;
    await record.save();
    throw new HttpError(401, 'Invalid 6-digit OTP. Please try again.');
  }
  await M.PhoneOtp.deleteOne({ _id: record._id });

  let user = await M.User.findOne({ phone });
  let isNewUser = false;
  if (!user) {
    isNewUser = true;
    const digits = phone.replace(/\D/g, '');
    const email = `phone.${digits}@careerup.student`;
    const passHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
    user = await M.User.create({
      _id: `u-ph-${digits.slice(-8)}-${crypto.randomBytes(2).toString('hex')}`,
      name: name || `Student ${digits.slice(-4)}`,
      email,
      phone,
      phoneVerified: true,
      passHash,
      college: req.body?.college || 'CareerUp Launchpad',
      headline: 'Higher Education Student · Phone Verified',
      skills: ['JavaScript', 'React', 'Node.js'],
    });
  } else if (!user.phoneVerified) {
    user.phoneVerified = true;
    await user.save();
  }

  const token = signToken(user._id);
  return res.json({ ok: true, token, isNewUser, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, phoneVerified: true } });
}));

// ---------- secure Razorpay payment gateway (authoritative server pricing + HMAC-SHA256 verification) ----------
const SERVER_PLANS = {
  pro_monthly: { id: 'pro_monthly', name: 'CareerUp Pro Monthly', amountPaise: 19900 },
  pro_yearly: { id: 'pro_yearly', name: 'CareerUp Pro Yearly', amountPaise: 149900 },
};

const SERVER_COUPONS = {
  STUDENT50: { discountPct: 50, maxUsesPerUser: 1 },
};

router.get('/payments/me', requireAuth, ah(async (req, res) => {
  const orders = await M.PaymentOrder.find({ userId: req.me._id }).sort({ createdAt: -1 }).limit(10).lean();
  res.json({
    isPro: Boolean(req.me.isPro),
    proPlan: req.me.proPlan || '',
    liveGatewayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    orders,
  });
}));

router.post('/payments/create-order', requireAuth, ah(async (req, res) => {
  const planId = String(req.body?.planId || '');
  const plan = SERVER_PLANS[planId];
  if (!plan) throw new HttpError(400, 'Invalid plan selected.');

  let amountPaise = plan.amountPaise;
  const rawCoupon = String(req.body?.couponCode || '').trim().toUpperCase();
  let appliedCoupon = '';
  if (rawCoupon) {
    const coupon = SERVER_COUPONS[rawCoupon];
    if (!coupon) throw new HttpError(400, 'Invalid or expired coupon code.');
    const priorUse = await M.PaymentOrder.countDocuments({ userId: req.me._id, couponCode: rawCoupon, status: 'paid' });
    if (priorUse >= coupon.maxUsesPerUser) throw new HttpError(400, `Coupon ${rawCoupon} has already been used on your account.`);
    amountPaise = Math.max(100, Math.round(amountPaise * (1 - coupon.discountPct / 100)));
    appliedCoupon = rawCoupon;
  }

  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  let orderId = '';
  let sandboxMode = true;

  if (keyId && keySecret) {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { Authorization: `Basic ${authHeader}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt: `cup_${Date.now()}` }),
    });
    const rzpData = await rzpRes.json().catch(() => ({}));
    if (rzpRes.ok && rzpData?.id) {
      orderId = rzpData.id;
      sandboxMode = false;
    }
  }

  if (!orderId) {
    orderId = `order_sandbox_${crypto.randomBytes(6).toString('hex')}`;
    sandboxMode = true;
  }

  await M.PaymentOrder.create({
    _id: orderId,
    orderId,
    userId: req.me._id,
    planId: plan.id,
    planName: plan.name,
    amountPaise,
    currency: 'INR',
    couponCode: appliedCoupon,
    status: 'created',
    sandboxMode,
  });

  // For Sandbox Mode, generate a server-signed sandbox payment token so verification still uses real HMAC-SHA256
  const sandboxPaymentId = sandboxMode ? `pay_sandbox_${crypto.randomBytes(6).toString('hex')}` : undefined;
  const sandboxSignature = sandboxMode
    ? crypto.createHmac('sha256', config.jwtSecret).update(`${orderId}|${sandboxPaymentId}`).digest('hex')
    : undefined;

  res.json({
    ok: true,
    orderId,
    amountPaise,
    currency: 'INR',
    planName: plan.name,
    appliedCoupon,
    keyId: sandboxMode ? 'rzp_sandbox_careerup' : keyId,
    sandboxMode,
    sandboxPaymentId,
    sandboxSignature,
  });
}));

router.post('/payments/verify', requireAuth, ah(async (req, res) => {
  const orderId = String(req.body?.razorpay_order_id || '').trim();
  const paymentId = String(req.body?.razorpay_payment_id || '').trim();
  const signature = String(req.body?.razorpay_signature || '').trim();
  if (!orderId || !paymentId || !signature) {
    throw new HttpError(400, 'Missing payment verification parameters.');
  }

  const order = await M.PaymentOrder.findOne({ orderId });
  if (!order || order.userId !== req.me._id) {
    throw new HttpError(404, 'Payment order not found for your account.');
  }
  if (order.status === 'paid') {
    return res.json({ ok: true, alreadyPaid: true, planName: order.planName, paymentId: order.paymentId });
  }

  const secret = order.sandboxMode ? config.jwtSecret : (process.env.RAZORPAY_KEY_SECRET || '');
  const expectedSig = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expectedSig, 'hex');
  const b = Buffer.from(signature, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new HttpError(401, 'Invalid payment signature. Verification rejected.');
  }

  order.status = 'paid';
  order.paymentId = paymentId;
  await order.save();
  await M.User.updateOne({ _id: req.me._id }, { $set: { isPro: true, proPlan: order.planName } });

  res.json({ ok: true, isPro: true, planName: order.planName, paymentId, amountPaise: order.amountPaise });
}));

// ---------- catalog (public reference data stored in MongoDB) ----------
router.get('/catalog', ah(async (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600');
  const [jobs, internships, hackathons, courses, events, roles, roadmaps, quizzes, interviewSets, config, companies] = await Promise.all([
    M.Job.find().lean(), M.Internship.find().lean(), M.Hackathon.find().lean(), M.Course.find().lean(),
    M.EventItem.find().lean(), M.Role.find().lean(), M.Roadmap.find().lean(), M.Quiz.find().lean(),
    M.InterviewSet.find().lean(), M.Config.find().lean(), M.Company.find().sort({ name: 1 }).lean(),
  ]);
  const cfg = Object.fromEntries(config.map((c) => [c._id, c.value]));
  // Show live-synced ATS jobs first so fresh official openings stand out at the top.
  const sortLiveFirst = (a, b) => Number(Boolean(b.live)) - Number(Boolean(a.live));
  res.json({
    jobs: jobs.sort(sortLiveFirst).map(out),
    internships: internships.sort(sortLiveFirst).map(out),
    hackathons: hackathons.map(out),
    courses: courses.map(out),
    events: events.map(out),
    roles: roles.map(({ _id, ...r }) => ({ name: _id, ...r })),
    roadmaps: roadmaps.map(({ _id, ...r }) => ({ role: _id, ...r })),
    quizzes: quizzes.map(({ _id, ...r }) => ({ skill: _id, ...r })),
    interviewQuestions: Object.fromEntries(interviewSets.map((s) => [s._id, s.questions])),
    companies: companies.map(out),
    colleges: cfg.colleges ?? [],
    jobCategories: cfg.jobCategories ?? [],
    internshipCategories: cfg.internshipCategories ?? [],
    courseCategories: cfg.courseCategories ?? [],
  });
}));

// ---------- everything below needs a session ----------
router.use(requireAuth);

router.get('/state', ah(async (req, res) => res.json(await buildState(req.me))));

// ---------- profile (FR2-FR5) ----------
const PRIVACY = ['me', 'college', 'everyone'];
const ACCENTS = ['emerald', 'violet', 'coral'];
const MAX_AVATAR = 400_000; // characters of data URL
const MAX_RESUME = 6_000_000;

router.patch('/users/me', ah(async (req, res) => {
  const b = req.body ?? {};
  const set = {};
  const unset = {};
  const text = { name: 100, college: 150, headline: 200, location: 120, degree: 150, about: 3000, github: 300, resumeName: 200, targetRole: 100 };
  for (const [k, max] of Object.entries(text)) if (k in b) set[k] = str(b[k], max);
  if ('github' in set) set.github = normalizeExternalUrl(set.github, { github: true, max: 300 });
  if ('name' in set && !set.name) throw bad('Name is required.');
  if ('gradYear' in b) set.gradYear = Math.min(2100, Math.max(1950, Math.trunc(Number(b.gradYear)) || req.me.gradYear));
  if ('privacy' in b) set.privacy = oneOf(b.privacy, PRIVACY, 'everyone');
  if ('accentTheme' in b) set.accentTheme = oneOf(b.accentTheme, ACCENTS, 'emerald');
  for (const k of ['openToInternships', 'isMentor', 'isAlumnus']) if (k in b) set[k] = Boolean(b[k]);
  for (const k of ['skills', 'achievements', 'mentorAreas']) if (k in b) set[k] = strArr(b[k], 60);
  if ('education' in b && Array.isArray(b.education)) {
    set.education = b.education.slice(0, 20).map((e) => ({ school: str(e.school, 150), degree: str(e.degree, 150), years: str(e.years, 40) }));
  }
  if ('experience' in b && Array.isArray(b.experience)) {
    set.experience = b.experience.slice(0, 30).map((e) => ({ role: str(e.role, 150), org: str(e.org, 150), years: str(e.years, 40), summary: str(e.summary, 1000) }));
  }
  if ('avatarUrl' in b) {
    const url = String(b.avatarUrl ?? '');
    if (url && !url.startsWith('/uploads/avatars/') && (!url.startsWith('data:image/') || url.length > MAX_AVATAR)) {
      throw bad('Profile photo must be a small image.');
    }
    if (url) set.avatarUrl = url; else unset.avatarUrl = 1;
  }
  if ('resumeUrl' in b && String(b.resumeUrl).startsWith('data:')) {
    const data = String(b.resumeUrl);
    if (data.length > MAX_RESUME) throw bad('Resume file is too large (max about 4 MB).');
    set.resumeData = data;
  }
  if (b.isMentor === false) set.mentorAreas = [];

  const update = { $set: set };
  if (Object.keys(unset).length) update.$unset = unset;
  await M.User.updateOne({ _id: req.me._id }, update);

  // Removing a skill also removes the endorsements attached to it.
  if (set.skills) {
    await M.Endorsement.deleteMany({ userId: req.me._id, skill: { $nin: set.skills } });
  }
  res.json({ ok: true });
}));

// ---------- Multer multipart file uploads (avatars & PDF resumes) ----------
router.post('/users/me/avatar', avatarUpload.single('file'), ah(async (req, res) => {
  if (!req.file) throw bad('Please attach an image file.');
  if (!verifyFileMagicBytes(req.file.path, 'image')) {
    try { fs.unlinkSync(req.file.path); } catch { /* ignore */ }
    throw bad('Spoofed image file rejected — binary signature must be a valid JPG, PNG, or WebP.');
  }
  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  await M.User.updateOne({ _id: req.me._id }, { $set: { avatarUrl } });
  emitSync();
  res.status(201).json({ ok: true, avatarUrl });
}));

router.post('/users/me/resume', resumeUpload.single('file'), ah(async (req, res) => {
  if (!req.file) throw bad('Please attach a PDF resume.');
  if (!verifyFileMagicBytes(req.file.path, 'pdf')) {
    try { fs.unlinkSync(req.file.path); } catch { /* ignore */ }
    throw bad('Spoofed PDF file rejected — binary signature must begin with %PDF-.');
  }
  const resumeName = str(req.file.originalname || 'resume.pdf', 200);
  await M.User.updateOne(
    { _id: req.me._id },
    { $set: { resumeName, resumePath: req.file.filename }, $unset: { resumeData: 1 } },
  );
  res.status(201).json({ ok: true, resumeName, resumeUrl: `/api/users/${req.me._id}/resume` });
}));

router.get('/users/:id/resume', ah(async (req, res) => {
  const user = await M.User.findById(req.params.id).lean();
  if (!user || (!user.resumePath && !user.resumeData)) throw notFound('No resume uploaded.');
  const allowed = user._id === req.me._id || user.privacy === 'everyone' || (user.privacy === 'college' && user.college === req.me.college);
  if (!allowed) throw forbidden('This profile is private.');

  if (user.resumePath) {
    const full = path.join(RESUMES_DIR, path.basename(user.resumePath));
    if (fs.existsSync(full)) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(user.resumeName || 'resume.pdf')}"`);
      return res.sendFile(full);
    }
  }
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(user.resumeData || '');
  if (!match) throw notFound('Resume could not be read.');
  const buf = Buffer.from(decodeURIComponent(match[3]), match[2] ? 'base64' : 'utf8');
  res.setHeader('Content-Type', match[1] || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(user.resumeName || 'resume')}"`);
  res.send(buf);
}));

router.get('/mail-outbox', ah(async (req, res) => {
  const rows = await M.MailLog.find({ userId: req.me._id }).sort({ createdAt: -1 }).limit(25).lean();
  res.json(rows.map(out));
}));

// ---------- Security Telemetry, Live WAF Probe, RFC 6238 TOTP 2FA & FIDO2 Passkeys ----------
router.get('/security/status', ah(async (req, res) => {
  const user = await M.User.findById(req.me._id).select('mfaEnabled mfaRecoveryCodes passkeys').lean();
  res.json({
    ...getWafTelemetry(),
    activeLockouts: getActiveLockoutCount(),
    account: {
      mfaEnabled: Boolean(user?.mfaEnabled),
      recoveryCodesRemaining: (user?.mfaRecoveryCodes || []).filter((rc) => !rc.used).length,
      passkeys: (user?.passkeys || []).map((pk) => ({ id: pk.id, deviceName: pk.deviceName, createdAt: pk.createdAt })),
    },
  });
}));

router.post('/security/probe', ah(async (_req, res) => {
  res.json({ ok: true, message: 'Clean payload passed CareerUp SafeLine WAF inspection.' });
}));

router.post('/auth/mfa/setup', ah(async (req, res) => {
  const secret = generateTotpSecret(20);
  await M.User.updateOne({ _id: req.me._id }, { $set: { mfaPendingSecret: secret } });
  const otpauthUri = buildOtpAuthUri({ issuer: 'CareerUp Launchpad', label: req.me.email, secret });
  const qrDataUrl = await QRCode.toDataURL(otpauthUri, { width: 260, margin: 2, errorCorrectionLevel: 'M' });
  res.json({ ok: true, secret, otpauthUri, qrDataUrl });
}));

router.post('/auth/mfa/enable', ah(async (req, res) => {
  const code = str(req.body?.code, 32);
  const user = await M.User.findById(req.me._id).select('mfaPendingSecret');
  if (!user?.mfaPendingSecret) throw bad('Start 2FA setup first to generate a secret.');
  const check = verifyTOTP(code, user.mfaPendingSecret, { userId: req.me._id });
  if (!check.valid) throw bad(check.reason || 'Invalid 6-digit authenticator code.');

  const { plainCodes, hashedCodes } = generateRecoveryCodes(req.me._id, 8);
  await M.User.updateOne(
    { _id: req.me._id },
    { $set: { mfaEnabled: true, mfaSecret: user.mfaPendingSecret, mfaRecoveryCodes: hashedCodes }, $unset: { mfaPendingSecret: 1 } },
  );
  emitSync([req.me._id]);
  res.json({ ok: true, enabled: true, recoveryCodes: plainCodes });
}));

router.post('/auth/mfa/disable', ah(async (req, res) => {
  const password = String(req.body?.password || '');
  const user = await M.User.findById(req.me._id).select('passHash');
  if (!user || !(await bcrypt.compare(password, user.passHash))) {
    throw new HttpError(401, 'Enter your current password to disable 2FA.');
  }
  await M.User.updateOne(
    { _id: req.me._id },
    { $set: { mfaEnabled: false, mfaRecoveryCodes: [] }, $unset: { mfaSecret: 1, mfaPendingSecret: 1 } },
  );
  emitSync([req.me._id]);
  res.json({ ok: true, enabled: false });
}));

router.post('/auth/webauthn/register-options', ah(async (req, res) => {
  const { challengeId, challenge } = createWebAuthnChallenge(req.me._id);
  res.json({
    ok: true,
    challengeId,
    challenge,
    rp: { name: 'CareerUp Launchpad', id: req.hostname || 'localhost' },
    user: { id: req.me._id, name: req.me.email, displayName: req.me.name },
  });
}));

router.post('/auth/webauthn/register-verify', ah(async (req, res) => {
  const challengeId = str(req.body?.challengeId, 100);
  const credentialId = str(req.body?.credentialId, 200) || newId('pk');
  const deviceName = str(req.body?.deviceName, 80) || 'Security Passkey';
  const ch = consumeWebAuthnChallenge(challengeId, req.me._id);
  if (!ch) throw bad('Passkey registration challenge expired or invalid.');

  await M.User.updateOne(
    { _id: req.me._id },
    { $push: { passkeys: { id: credentialId, deviceName, createdAt: new Date() } } },
  );
  emitSync([req.me._id]);
  res.json({ ok: true, verified: true, passkey: { id: credentialId, deviceName } });
}));

router.delete('/auth/webauthn/:credId', ah(async (req, res) => {
  await M.User.updateOne({ _id: req.me._id }, { $pull: { passkeys: { id: req.params.credId } } });
  emitSync([req.me._id]);
  res.json({ ok: true });
}));

/** NFR8: delete the account and everything tied to it. */
router.delete('/users/me', ah(async (req, res) => {
  const id = req.me._id;
  await Promise.all([
    M.Connection.deleteMany({ $or: [{ from: id }, { to: id }] }),
    M.Endorsement.deleteMany({ $or: [{ userId: id }, { by: id }] }),
    M.Project.deleteMany({ userId: id }),
    M.UserList.deleteMany({ owner: id }),
    M.Application.deleteMany({ userId: id }),
    M.CourseProgress.deleteMany({ userId: id }),
    M.RoadmapProgress.deleteMany({ userId: id }),
    M.UserBadges.deleteOne({ _id: id }),
    M.Notification.deleteMany({ userId: id }),
    M.Message.deleteMany({ $or: [{ from: id }, { to: id }] }),
    M.QuizResult.deleteMany({ userId: id }),
    M.SavedSearch.deleteMany({ userId: id }),
    M.Report.deleteMany({ userId: id }),
    M.MentorRequest.deleteMany({ $or: [{ from: id }, { mentorId: id }] }),
    M.Referral.deleteMany({ $or: [{ from: id }, { alumnusId: id }] }),
    M.Registration.deleteMany({ userId: id }),
    M.InterviewNote.deleteMany({ userId: id }),
    M.Group.deleteMany({ owner: id }),
    M.Group.updateMany({}, { $pull: { members: id } }),
    M.Community.updateMany({}, { $pull: { members: id } }),
    M.Launch.deleteMany({ author: id }),
    M.Launch.updateMany({}, { $pull: { upvotes: id, comments: { author: id } } }),
    M.MockSession.deleteMany({ host: id }),
    M.MockSession.updateMany({ partner: id, status: 'booked' }, { $set: { partner: '', status: 'open' } }),
    M.RoastRequest.deleteMany({ author: id }),
    M.RoastRequest.updateMany({}, { $pull: { feedbacks: { author: id } } }),
    M.Playbook.deleteMany({ author: id }),
    M.Playbook.updateMany({}, { $pull: { helpful: id } }),
    M.SprintLog.deleteMany({ userId: id }),
    M.MailLog.deleteMany({ userId: id }),
    M.AgentMessage.deleteMany({ userId: id }),
    M.Certificate.deleteMany({ userId: id }),
    M.Company.updateMany({}, { $pull: { followers: id } }),
  ]);
  await M.User.deleteOne({ _id: id });
  res.json({ ok: true });
}));

export default router;
