# CareerUp Security & Verification Architecture

CareerUp integrates battle-tested security and verification layers derived from GitHub's highest-starred open-source security repositories:

| Repository | GitHub Stars | Role in CareerUp |
|---|---|---|
| [`OWASP/CheatSheetSeries`](https://github.com/OWASP/CheatSheetSeries) | 34.6k â˜… | Application security controls, input sanitization, auth & session hardening |
| [`authelia/authelia`](https://github.com/authelia/authelia) | 30.0k â˜… | RFC 6238 TOTP 2FA, single-use recovery codes, FIDO2/WebAuthn passkeys & brute-force login regulation (`423 Locked`) |
| [`chaitin/SafeLine`](https://github.com/chaitin/SafeLine) | 23.7k â˜… | Express WAF pattern engine (SQLi, NoSQLi, XSS, RCE, LFI, SSRF, Prototype Pollution, Scanner blocking) |
| [`cure53/DOMPurify`](https://github.com/cure53/DOMPurify) | 17.6k â˜… | Installed client-side XSS sanitizer (`dompurify` in `client/src/lib/sanitize.ts`) |
| [`helmetjs/helmet`](https://github.com/helmetjs/helmet) | 10.8k â˜… | Installed Express HTTP security headers middleware |
| [`panva/jose`](https://github.com/panva/jose) | 7.9k â˜… | Installed RFC 7515 Compact JWS (`HS256`) cryptographic certificate signing & public verification |
| [`leizongmin/js-xss`](https://github.com/leizongmin/js-xss) | 5.3k â˜… | Installed server-side HTML/XSS input sanitizer (`xss` inside `server/src/lib/waf.js`) |

## Layers Implemented

1. **SafeLine-Inspired WAF & MongoDB NoSQL Injection Shield (`server/src/lib/waf.js`)**:
   - Inspects every URL, query string, User-Agent, raw JSON payload, and parsed JSON object for `WAF-SQLI-01`, `WAF-NOSQL-01` (`$gt`, `$ne`, `$where`, etc.), `WAF-XSS-01`, `WAF-RCE-01`, `WAF-LFI-01`, `WAF-ACL-01` (blocks `.env`, `.git`, `.mongo-data`, `package.json`), `WAF-SSRF-01`, `WAF-PROTO-01` (`__proto__` / `constructor.prototype`), and `WAF-SCAN-01` (`sqlmap`, `nikto`, etc.).
   - Injects HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`.
   - Exposes real-time zero-PII telemetry at `GET /api/security/status` and a live interactive Attack Test Lab at `/security`.

2. **Multi-Factor Authentication, Passkeys & Brute-Force Lockout (`server/src/lib/authSecurity.js`)**:
   - **RFC 6238 TOTP 2FA**: Cryptographic Base32 secret generation, real scannable `otpauth://` QR codes (`POST /api/auth/mfa/setup`), constant-time verification with anti-replay step tracking (`POST /api/auth/mfa/enable`), and login challenge verification (`POST /api/auth/mfa/verify`).
   - **8 Single-Use Recovery Codes**: HMAC-SHA256 hashed in MongoDB; never leaked in `/api/state` or `/api/users`.
   - **FIDO2 / WebAuthn Passkeys**: Challenge-response enrollment stored in MongoDB (`POST /api/auth/webauthn/register-options`, `POST /api/auth/webauthn/register-verify`).
   - **Authelia Login Regulation**: Automatically locks accounts (`HTTP 423 Locked` + `Retry-After`) for 5 minutes after 5 failed login attempts within 2 minutes.

3. **Tamper-Evident JWS Certificates (`panva/jose`)**:
   - Every issued certificate is signed with an RFC 7515 Compact JWS (`HS256`) token and SHA-256 fingerprint, verified live on every unauthenticated QR scan at `GET /api/certificates/verify/:id`.
