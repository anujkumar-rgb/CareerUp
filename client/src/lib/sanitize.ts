// Client-side XSS sanitization powered by cure53/DOMPurify (17.6k★ on GitHub).
import DOMPurify from 'dompurify';

/** Strips all HTML/script vectors and returns safe plain text. */
export function sanitizePlainText(input: string): string {
  return DOMPurify.sanitize(String(input ?? ''), { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}

/** Sanitizes rich HTML safely while keeping only safe formatting tags. */
export function sanitizeRichHtml(html: string): string {
  return DOMPurify.sanitize(String(html ?? ''), {
    ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'code', 'br', 'p', 'ul', 'li', 'span'],
    ALLOWED_ATTR: ['class'],
  });
}

/** Ensures external profile/repo/demo links always have https:// so browsers never resolve them as localhost 404s. */
export function safeExternalUrl(raw?: string | null, github = false): string {
  const val = String(raw ?? '').trim();
  if (!val || /^(javascript|data|vbscript):/i.test(val)) return '';
  if (github) {
    const clean = val.replace(/^@+/, '');
    if (/^[a-z0-9](?:[a-z0-9-]{0,38})(?:\/[a-z0-9._-]+)?$/i.test(clean)) {
      return `https://github.com/${clean}`;
    }
    if (/^(www\.)?github\.com\//i.test(clean)) {
      return `https://${clean.replace(/^www\./i, '')}`;
    }
  }
  if (/^https?:\/\//i.test(val)) return val;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(val)) return `https://${val}`;
  return '';
}
