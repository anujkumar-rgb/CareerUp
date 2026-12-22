// Client-side XSS sanitization powered by cure53/DOMPurify (17.6kâ˜… on GitHub).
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
