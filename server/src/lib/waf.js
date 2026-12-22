// CareerUp SafeLine-Inspired Web Application Firewall (WAF) & MongoDB NoSQL Injection Shield
// Powered by GitHub's top-starred security ecosystems: OWASP (34.6kâ˜…), chaitin/SafeLine (23.7kâ˜…),
// helmetjs/helmet (10.8kâ˜…), leizongmin/js-xss (5.3kâ˜…), and anujkumar-rgb/smart-waste-management-system-2.0.
import crypto from 'node:crypto';
import filterXSS from 'xss';

const AUTO_BAN_STRIKE_THRESHOLD = 12;
const AUTO_BAN_DURATION_MS = 5 * 60 * 1000;

const BLOCKED_STATIC_PATTERNS = [
  /(^|\/)\.env(\.|$)/i,
  /(^|\/)\.git(\/|$)/i,
  /(^|\/)\.mongo-data(\/|$)/i,
  /(^|\/)package(-lock)?\.json$/i,
  /(^|\/)caddyfile$/i,
  /(^|\/)docker-compose/i,
  /(^|\/)server\.js$/i,
];

const SCANNER_UA_PATTERN = /\b(sqlmap|nikto|acunetix|nessus|masscan|nmap|gobuster|dirbuster|wpscan|zgrab|havij)\b/i;

const THREAT_RULES = [
  {
    id: 'WAF-SQLI-01',
    category: 'SQL Injection',
    severity: 'critical',
    patterns: [
      /(\bunion\b\s+(all\s+)?\bselect\b)/i,
      /(\bselect\b\s+.*\bfrom\b\s+\b(users|information_schema|pg_catalog|mysql)\b)/i,
      /(['"`]\s*(or|and)\s+['"`]?\d+['"`]?\s*=\s*['"`]?\d+)/i,
      /(;\s*(drop|delete|truncate|alter|exec|execute)\s+(table|database|schema))/i,
      /(\b(sleep|benchmark|pg_sleep|waitfor\s+delay)\s*\()/i,
    ],
  },
  {
    id: 'WAF-NOSQL-01',
    category: 'NoSQL Operator Injection',
    severity: 'critical',
    patterns: [
      /\$(where|function|accumulator)\b/i,
    ],
  },
  {
    id: 'WAF-XSS-01',
    category: 'Cross-Site Scripting (XSS)',
    severity: 'high',
    patterns: [
      /<\s*script\b[^>]*>/i,
      /<\s*\/\s*script\s*>/i,
      /\bjavascript\s*:/i,
      /\bvbscript\s*:/i,
      /\bon(error|load|mouseover|focus|click|submit)\s*=\s*['"]?[^'">\s]+/i,
      /<\s*(iframe|object|embed|svg)\b[^>]*\bon\w+\s*=/i,
      /\bdocument\.(cookie|domain|write)\b/i,
    ],
  },
  {
    id: 'WAF-RCE-01',
    category: 'Command / Code Injection',
    severity: 'critical',
    patterns: [
      /(;\s*|\|\|\s*|&&\s*)\b(cat|ls|id|whoami|uname|wget|curl|nc|bash|sh|powershell|cmd\.exe)\b/i,
      /\$\(\s*(cat|ls|id|whoami|curl|wget|bash|sh)\b/i,
      /\brequire\s*\(\s*['"](child_process|fs|net|http|os)['"]\s*\)/i,
      /\bprocess\.(env|exit|mainModule)\b/i,
    ],
  },
  {
    id: 'WAF-LFI-01',
    category: 'Path Traversal / LFI',
    severity: 'high',
    patterns: [
      /(\.\.[/\\]){2,}/,
      /(%2e%2e[%2f%5c]){2,}/i,
      /\/etc\/(passwd|shadow|hosts)\b/i,
      /\\windows\\system32\\/i,
      /\/\.git\/(config|HEAD)\b/i,
      /\/\.env(\.|$)/i,
    ],
  },
  {
    id: 'WAF-SSRF-01',
    category: 'SSRF / Metadata Probe',
    severity: 'high',
    patterns: [
      /169\.254\.169\.254/,
      /metadata\.google\.internal/i,
      /\b(gopher|dict|file):\/\//i,
    ],
  },
  {
    id: 'WAF-PROTO-01',
    category: 'Prototype Pollution',
    severity: 'critical',
    patterns: [
      /__proto__/i,
      /\bconstructor\s*\[\s*['"]prototype['"]\s*\]/i,
      /\bObject\.prototype\b/i,
    ],
  },
];

const DANGEROUS_NOSQL_KEYS = new Set([
  '$gt', '$gte', '$lt', '$lte', '$ne', '$in', '$nin', '$regex', '$where', '$expr', '$or', '$and', '$nor', '$not', '$exists', '$function',
]);

const strikeStore = new Map(); // ip -> { count, bannedUntil }
const securityEvents = [];     // circular buffer (max 100)
const securityStats = {
  startedAt: Date.now(),
  totalInspected: 0,
  totalAllowed: 0,
  totalBlockedWaf: 0,
  totalSensitiveBlocked: 0,
  categoriesBlocked: {},
};

export function getClientIp(req) {
  const headers = req.headers || {};
  const forwarded = headers['x-forwarded-for'] || headers['x-real-ip'] || headers['cf-connecting-ip'];
  let ip = forwarded ? String(forwarded).split(',')[0].trim() : req.socket?.remoteAddress || '127.0.0.1';
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (ip === '::1') ip = '127.0.0.1';
  return ip;
}

export function recordSecurityEvent({ ip, method, pathname, ruleId, category, severity, detail }) {
  const evt = {
    id: `SEC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    timestamp: new Date().toISOString(),
    ip,
    method,
    pathname,
    ruleId,
    category,
    severity,
    detail: String(detail || '').slice(0, 160),
  };
  securityEvents.unshift(evt);
  if (securityEvents.length > 100) securityEvents.pop();

  securityStats.totalBlockedWaf += 1;
  securityStats.categoriesBlocked[category] = (securityStats.categoriesBlocked[category] || 0) + 1;

  if (ip !== '127.0.0.1' && ip !== 'localhost') {
    const entry = strikeStore.get(ip) || { count: 0, bannedUntil: 0 };
    entry.count += 1;
    if (entry.count >= AUTO_BAN_STRIKE_THRESHOLD) {
      entry.bannedUntil = Date.now() + AUTO_BAN_DURATION_MS;
    }
    strikeStore.set(ip, entry);
  }
  return evt;
}

function scanString(val) {
  if (!val || typeof val !== 'string') return null;
  // Skip legitimate base64 media/PDF data URIs to avoid false positives on avatars & resumes
  if (/^data:(image|audio|application\/pdf)[a-zA-Z0-9.+/-]*;base64,/.test(val)) return null;
  for (const rule of THREAT_RULES) {
    for (const rx of rule.patterns) {
      if (rx.test(val)) return { ruleId: rule.id, category: rule.category, severity: rule.severity };
    }
  }
  return null;
}

function scanObject(obj, depth = 0) {
  if (depth > 8 || obj == null) return null;
  if (typeof obj === 'string') return scanString(obj);
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const hit = scanObject(item, depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  if (typeof obj === 'object') {
    for (const key of Object.keys(obj)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return { ruleId: 'WAF-PROTO-01', category: 'Prototype Pollution', severity: 'critical' };
      }
      if (DANGEROUS_NOSQL_KEYS.has(key)) {
        return { ruleId: 'WAF-NOSQL-01', category: 'NoSQL Operator Injection', severity: 'critical' };
      }
      const keyHit = scanString(key);
      if (keyHit) return keyHit;
      const valHit = scanObject(obj[key], depth + 1);
      if (valHit) return valHit;
    }
  }
  return null;
}

export function sanitizeObject(obj, depth = 0) {
  if (depth > 8 || obj == null) return obj;
  if (typeof obj === 'string') {
    if (/^data:(image|audio|application\/pdf)[a-zA-Z0-9.+/-]*;base64,/.test(obj)) return obj;
    if (/<[a-z!/][^>]*>/i.test(obj)) {
      return filterXSS(obj, { whiteList: {}, stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style'] });
    }
    return obj;
  }
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map((item) => sanitizeObject(item, depth + 1));
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    clean[k] = sanitizeObject(v, depth + 1);
  }
  return clean;
}

function isSensitiveStaticPath(pathname) {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  const normalized = decoded.replace(/\\/g, '/').replace(/^\/+/, '');
  return BLOCKED_STATIC_PATTERNS.some((rx) => rx.test(normalized));
}

function blockResponse(res, status, evt) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({
    error: status === 429 ? 'Temporarily blocked due to repeated security violations.' : 'Request blocked by CareerUp SafeLine WAF.',
    code: evt.ruleId,
    category: evt.category,
    severity: evt.severity,
    eventId: evt.id,
    timestamp: evt.timestamp,
  });
}

/** Express middleware applying Caddy-grade security headers + SafeLine WAF inspection on every request. */
export function careerUpWafMiddleware(req, res, next) {
  // Apply Caddy-hardened security headers
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('X-WAF-Engine', 'CareerUp-SafeLine-Guard/2.0');

  // Skip WebSocket/Socket.IO polling transport
  if (req.path.startsWith('/socket.io')) return next();

  securityStats.totalInspected += 1;
  const ip = getClientIp(req);
  const method = (req.method || 'GET').toUpperCase();
  const pathname = req.path || '/';

  // 1. Check active IP cooldown ban
  const strikes = strikeStore.get(ip);
  if (strikes && strikes.bannedUntil > Date.now()) {
    const retryAfter = Math.ceil((strikes.bannedUntil - Date.now()) / 1000);
    res.setHeader('Retry-After', String(retryAfter));
    const evt = recordSecurityEvent({
      ip, method, pathname,
      ruleId: 'WAF-BAN-01', category: 'Auto-Banned IP Cooldown', severity: 'high',
      detail: `Temporary cooldown active (${retryAfter}s remaining)`,
    });
    return blockResponse(res, 429, evt);
  }

  // 2. Block direct access to sensitive config/database files
  if (isSensitiveStaticPath(pathname)) {
    securityStats.totalSensitiveBlocked += 1;
    const evt = recordSecurityEvent({
      ip, method, pathname,
      ruleId: 'WAF-ACL-01', category: 'Sensitive File Access', severity: 'critical',
      detail: `Blocked sensitive path probe: ${pathname}`,
    });
    return blockResponse(res, 403, evt);
  }

  // 3. Block known automated vulnerability scanner User-Agents
  const ua = String(req.headers['user-agent'] || '');
  if (SCANNER_UA_PATTERN.test(ua)) {
    const evt = recordSecurityEvent({
      ip, method, pathname,
      ruleId: 'WAF-SCAN-01', category: 'Automated Scanner Blocked', severity: 'high',
      detail: `Blocked scanner UA: ${ua.slice(0, 60)}`,
    });
    return blockResponse(res, 403, evt);
  }

  // 4. Inspect URL, raw query string, and parsed query params
  let decodedUrl = req.originalUrl || pathname;
  try { decodedUrl = decodeURIComponent(decodedUrl); } catch { /* keep raw */ }
  const urlHit = scanString(decodedUrl) || scanObject(req.query);
  if (urlHit) {
    const evt = recordSecurityEvent({
      ip, method, pathname,
      ruleId: urlHit.ruleId, category: urlHit.category, severity: urlHit.severity,
      detail: `Blocked malicious URL/query on ${method} ${pathname}`,
    });
    return blockResponse(res, 403, evt);
  }

  // 5. Inspect raw JSON text (catches __proto__ even before JSON.parse) + parsed JSON body
  if (req.rawBody && typeof req.rawBody === 'string') {
    if (/"__proto__"\s*:|"constructor"\s*:\s*\{[^}]*"prototype"/i.test(req.rawBody)) {
      const evt = recordSecurityEvent({
        ip, method, pathname,
        ruleId: 'WAF-PROTO-01', category: 'Prototype Pollution', severity: 'critical',
        detail: `Blocked prototype pollution in raw JSON payload on ${method} ${pathname}`,
      });
      return blockResponse(res, 403, evt);
    }
  }

  if (req.body && typeof req.body === 'object') {
    const bodyHit = scanObject(req.body);
    if (bodyHit) {
      const evt = recordSecurityEvent({
        ip, method, pathname,
        ruleId: bodyHit.ruleId, category: bodyHit.category, severity: bodyHit.severity,
        detail: `Blocked malicious payload in ${method} ${pathname}`,
      });
      return blockResponse(res, 403, evt);
    }
    req.body = sanitizeObject(req.body);
  }

  securityStats.totalAllowed += 1;
  return next();
}

export function getWafTelemetry() {
  const now = Date.now();
  let activeCooldownBans = 0;
  for (const [, info] of strikeStore.entries()) {
    if (info.bannedUntil > now) activeCooldownBans += 1;
  }
  return {
    engine: 'CareerUp SafeLine-Guard v2.0 + OWASP / Helmet / js-xss / panva-jose',
    poweredByRepos: [
      { repo: 'OWASP/CheatSheetSeries', stars: 34589, role: 'AppSec Controls & Threat Mitigations', url: 'https://github.com/OWASP/CheatSheetSeries' },
      { repo: 'authelia/authelia', stars: 29988, role: '2FA TOTP, Recovery Codes & Brute-Force Lockout Architecture', url: 'https://github.com/authelia/authelia' },
      { repo: 'chaitin/SafeLine', stars: 23694, role: 'WAF Pattern Engine (SQLi / XSS / RCE / LFI / SSRF / Proto)', url: 'https://github.com/chaitin/SafeLine' },
      { repo: 'cure53/DOMPurify', stars: 17605, role: 'Installed Client-Side DOM XSS Sanitizer (dompurify)', url: 'https://github.com/cure53/DOMPurify' },
      { repo: 'helmetjs/helmet', stars: 10755, role: 'Installed Express HTTP Security Headers Middleware', url: 'https://github.com/helmetjs/helmet' },
      { repo: 'panva/jose', stars: 7936, role: 'Installed RFC 7515 Compact JWS Certificate Signing & Verification', url: 'https://github.com/panva/jose' },
      { repo: 'leizongmin/js-xss', stars: 5314, role: 'Installed Server-Side HTML/XSS Input Sanitizer (xss)', url: 'https://github.com/leizongmin/js-xss' },
    ],
    status: 'active',
    uptimeSeconds: Math.floor((now - securityStats.startedAt) / 1000),
    stats: {
      totalInspected: securityStats.totalInspected,
      totalAllowed: securityStats.totalAllowed,
      totalBlockedWaf: securityStats.totalBlockedWaf,
      totalSensitiveBlocked: securityStats.totalSensitiveBlocked,
      activeCooldownBans,
      categoriesBlocked: { ...securityStats.categoriesBlocked },
    },
    protections: [
      'SQL Injection Semantic/Pattern Shield (WAF-SQLI-01)',
      'MongoDB NoSQL Operator Injection Guard (WAF-NOSQL-01)',
      'XSS & Script Injection Filter (WAF-XSS-01)',
      'OS Command & RCE Guard (WAF-RCE-01)',
      'Path Traversal & Sensitive File ACL (WAF-LFI-01 / WAF-ACL-01)',
      'SSRF & Prototype Pollution Shield (WAF-SSRF-01 / WAF-PROTO-01)',
      'Automated Scanner User-Agent Blocker (WAF-SCAN-01)',
      'Caddy-Grade HSTS / Frame / MIME / Referrer / COOP Headers',
    ],
    recentEvents: securityEvents.slice(0, 20),
  };
}
