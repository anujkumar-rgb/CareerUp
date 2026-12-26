// Multer disk storage for profile avatars and PDF resumes with UUID renaming,
// double-extension blocking, and magic-byte file signature validation.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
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

const MIME_TO_SAFE_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

const DANGEROUS_EXT_RE = /\.(php|phtml|phar|js|mjs|cjs|ts|sh|bash|exe|dll|bat|cmd|html|htm|svg|xml|jsp|asp|aspx)(\.|$)/i;

function hasDoubleOrDangerousExt(originalname) {
  const base = path.basename(String(originalname || ''));
  if (DANGEROUS_EXT_RE.test(base)) return true;
  const dots = base.split('.').length - 1;
  return dots > 1;
}

/** Validates actual binary file signature (magic bytes) to prevent spoofed MIME/extensions. */
export function verifyFileMagicBytes(filePath, kind) {
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(12);
  try {
    fs.readSync(fd, buf, 0, 12, 0);
  } finally {
    fs.closeSync(fd);
  }
  if (kind === 'pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (kind === 'image') {
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isWebp = buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    return isJpeg || isPng || isWebp;
  }
  return false;
}

const makeStorage = (dir, fallbackExt) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (_req, file, cb) => {
      const safeExt = MIME_TO_SAFE_EXT[file.mimetype] || fallbackExt;
      cb(null, `${randomUUID()}${safeExt}`);
    },
  });

export const avatarUpload = multer({
  storage: makeStorage(AVATARS_DIR, '.png'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (hasDoubleOrDangerousExt(file.originalname)) {
      return cb(bad('Invalid filename — double or executable extensions are not allowed.'));
    }
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) cb(null, true);
    else cb(bad('Please upload a JPG, PNG, or WebP image.'));
  },
});

export const resumeUpload = multer({
  storage: makeStorage(RESUMES_DIR, '.pdf'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (hasDoubleOrDangerousExt(file.originalname)) {
      return cb(bad('Invalid filename — double or executable extensions are not allowed.'));
    }
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(bad('Please upload a PDF resume.'));
  },
});
