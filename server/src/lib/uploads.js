// Multer disk storage for profile avatars and PDF resumes (keeps large binaries out of MongoDB documents).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { bad } from './util.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_ROOT = process.env.VERCEL
  ? path.join(os.tmpdir(), 'careerup-uploads')
  : path.resolve(here, '../../uploads');
export const AVATARS_DIR = path.join(UPLOADS_ROOT, 'avatars');
export const RESUMES_DIR = path.join(UPLOADS_ROOT, 'resumes');

fs.mkdirSync(AVATARS_DIR, { recursive: true });
fs.mkdirSync(RESUMES_DIR, { recursive: true });

const makeStorage = (dir, fallbackExt) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^a-z0-9.]/g, '') || fallbackExt;
      const prefix = String(req.me?._id || 'file').replace(/[^a-zA-Z0-9_-]/g, '');
      cb(null, `${prefix}-${Date.now()}-${randomBytes(4).toString('hex')}${ext}`);
    },
  });

export const avatarUpload = multer({
  storage: makeStorage(AVATARS_DIR, '.png'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) cb(null, true);
    else cb(bad('Please upload a JPG, PNG, or WebP image.'));
  },
});

export const resumeUpload = multer({
  storage: makeStorage(RESUMES_DIR, '.pdf'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(bad('Please upload a PDF resume.'));
  },
});
