// OpenAPI 3.0.3 Specification + Self-Contained Interactive API Explorer (/api/docs & /api/openapi.json).
export const OPENAPI_SPEC = {
  openapi: '3.0.3',
  info: {
    title: 'CareerUp Launchpad API',
    version: '2.0.0',
    description: 'Full-stack MERN Student Career Launchpad REST API — Authentication (JWT + Google OAuth + TOTP 2FA), Jobs & Student Application Forms, Connections & Private Groups, Organization-Issued JWS/QR Certificates, CareerPilot AI Agent, and SafeLine-style WAF.',
  },
  servers: [{ url: '/api', description: 'Current CareerUp API Server' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Public'],
        summary: 'API health, MongoDB status & active security/realtime stack',
        responses: { 200: { description: 'Server health telemetry' } },
      },
    },
    '/catalog': {
      get: {
        tags: ['Public'],
        summary: 'Fetch full catalog (32 jobs, 22 internships, 40 companies, 24 courses, 9 roadmaps, 9 quizzes)',
        responses: { 200: { description: 'Catalog JSON' } },
      },
    },
    '/certificates/verify/{id}': {
      get: {
        tags: ['Certificates & QR'],
        summary: 'Publicly verify an official JWS-HS256 signed QR certificate',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'CUP-2026-ANUJ01' } }],
        responses: { 200: { description: 'Verified credential, JWS signature status & student proof-of-work' }, 404: { description: 'Certificate not found' } },
      },
    },
    '/certificates/{id}/qr.png': {
      get: {
        tags: ['Certificates & QR'],
        summary: 'Generate live scannable QR code PNG (mode=url or mode=details)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'CUP-2026-ANUJ01' } },
          { name: 'mode', in: 'query', schema: { type: 'string', enum: ['url', 'details'] } },
        ],
        responses: { 200: { description: 'PNG QR image' } },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth & 2FA'],
        summary: 'Sign in with email & password (returns JWT or 2FA challenge)',
        requestBody: {
          required: true,
          content: { 'application/json': { example: { email: 'anuj@careerup.dev', password: 'careerup123' } } },
        },
        responses: { 200: { description: 'JWT token or MFA challenge' }, 401: { description: 'Invalid credentials' }, 423: { description: 'Brute-force lockout' } },
      },
    },
    '/auth/google/config': {
      get: {
        tags: ['Auth & 2FA'],
        summary: 'Check Google OAuth 2.0 client configuration status',
        responses: { 200: { description: 'Google OAuth config' } },
      },
    },
    '/state': {
      get: {
        tags: ['Career & Applications'],
        summary: 'Get authenticated user workspace state (scoped & sanitized)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Full user state' }, 401: { description: 'Unauthorized' } },
      },
    },
    '/applications/apply': {
      post: {
        tags: ['Career & Applications'],
        summary: 'Submit Student Application Detail Form for a job or internship',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              example: {
                jobId: 'job-1',
                jobType: 'job',
                applicant: {
                  fullName: 'Anuj Jha',
                  email: 'anuj@careerup.dev',
                  phone: '+91 98765 43210',
                  college: 'SRTCE, Maharashtra',
                  cgpa: '8.9/10',
                  availability: 'Immediate',
                  coverNote: 'Full-stack MERN developer with shipped projects.',
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Application submitted & tracked' } },
      },
    },
    '/groups': {
      post: {
        tags: ['Network & Social'],
        summary: 'Create a private Connection Group (members restricted to accepted connections)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { example: { name: 'MERN Placement Squad', description: 'Weekly mock drills' } } },
        },
        responses: { 201: { description: 'Group created' } },
      },
    },
    '/endorsements': {
      post: {
        tags: ['Network & Social'],
        summary: 'Endorse a skill on an accepted connection profile',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { example: { userId: 'u-riya', skill: 'React' } } },
        },
        responses: { 201: { description: 'Endorsement recorded' } },
      },
    },
    '/security/status': {
      get: {
        tags: ['AI & Security'],
        summary: 'Live SafeLine-style WAF telemetry, blocked attacks & 2FA status',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Security status JSON' } },
      },
    },
    '/agent/chat': {
      post: {
        tags: ['AI & Security'],
        summary: 'Chat with CareerPilot AI Agent (Gemini + 9 live MongoDB tools)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { example: { message: 'Prepare me for a Stripe interview' } } },
        },
        responses: { 201: { description: 'Agent response with tool execution metadata' } },
      },
    },
  },
};

export function renderSwaggerExplorerHtml() {
  const specJson = JSON.stringify(OPENAPI_SPEC).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CareerUp API Docs · OpenAPI 3.0</title>
  <style>
    :root { color-scheme: dark; --bg: #020617; --card: #0f172a; --border: #1e293b; --text: #f8fafc; --muted: #94a3b8; --accent: #10b981; --get: #0ea5e9; --post: #10b981; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.5; }
    header { position: sticky; top: 0; z-index: 10; background: rgba(2, 6, 23, 0.92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); padding: 14px 24px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 18px; }
    .pill { font-size: 11px; font-family: ui-monospace, monospace; background: rgba(16, 185, 129, 0.14); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.35); padding: 2px 8px; border-radius: 999px; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    input, textarea { background: #020617; color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 7px 10px; font-size: 13px; font-family: ui-monospace, monospace; }
    button, a.btn { background: var(--accent); color: #022c22; border: none; border-radius: 8px; padding: 7px 12px; font-size: 13px; font-weight: 700; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
    button.ghost, a.btn.ghost { background: transparent; color: var(--text); border: 1px solid var(--border); font-weight: 600; }
    main { max-width: 1040px; margin: 24px auto; padding: 0 20px 60px; display: flex; flex-direction: column; gap: 16px; }
    .desc { color: var(--muted); font-size: 14px; margin: 0; }
    .endpoint { background: var(--card); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .ep-head { padding: 12px 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; cursor: pointer; }
    .method { font-family: ui-monospace, monospace; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px; text-transform: uppercase; }
    .GET { background: rgba(14, 165, 233, 0.16); color: #38bdf8; }
    .POST { background: rgba(16, 185, 129, 0.16); color: #34d399; }
    .path { font-family: ui-monospace, monospace; font-weight: 700; font-size: 14px; }
    .summary { color: var(--muted); font-size: 13px; flex: 1; min-width: 200px; }
    .ep-body { border-top: 1px solid var(--border); padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
    pre { margin: 0; background: #020617; border: 1px solid var(--border); border-radius: 8px; padding: 12px; font-size: 12px; overflow-x: auto; max-height: 280px; color: #e2e8f0; }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  </style>
</head>
<body>
  <header>
    <div class="brand">CareerUp REST API <span class="pill">OpenAPI 3.0.3</span></div>
    <div class="actions">
      <input id="token" type="password" placeholder="Optional JWT Bearer token" style="width: 220px" />
      <a class="btn ghost" href="/api/openapi.json" target="_blank">OpenAPI JSON</a>
      <a class="btn ghost" href="/">← Back to CareerUp</a>
    </div>
  </header>
  <main>
    <p class="desc">${OPENAPI_SPEC.info.description}</p>
    <div id="list" style="display:flex;flex-direction:column;gap:12px;"></div>
  </main>
  <script>
    const spec = ${specJson};
    const list = document.getElementById('list');
    const tokenInput = document.getElementById('token');
    try { const saved = localStorage.getItem('careerup-token'); if (saved) tokenInput.value = saved; } catch {}
    for (const [rawPath, methods] of Object.entries(spec.paths)) {
      for (const [m, op] of Object.entries(methods)) {
        const method = m.toUpperCase();
        const card = document.createElement('div');
        card.className = 'endpoint';
        const samplePath = rawPath.replace('{id}', 'CUP-2026-ANUJ01');
        const exampleBody = op.requestBody?.content?.['application/json']?.example;
        card.innerHTML = \`
          <div class="ep-head">
            <span class="method \${method}">\${method}</span>
            <span class="path">/api\${rawPath}</span>
            <span class="summary">\${op.summary || ''}</span>
            <span class="pill">\${(op.tags && op.tags[0]) || 'API'}</span>
          </div>
          <div class="ep-body">
            <div class="row">
              <input class="url-in" value="/api\${samplePath}" style="flex:1;min-width:220px" />
              <button class="run-btn" type="button">Try it out</button>
            </div>
            \${exampleBody ? \`<textarea class="body-in" rows="5">\${JSON.stringify(exampleBody, null, 2)}</textarea>\` : ''}
            <pre class="out" style="display:none"></pre>
          </div>\`;
        card.querySelector('.run-btn').addEventListener('click', async () => {
          const url = card.querySelector('.url-in').value;
          const out = card.querySelector('.out');
          out.style.display = 'block';
          out.textContent = 'Running ' + method + ' ' + url + '...';
          try {
            const headers = { 'Content-Type': 'application/json' };
            if (tokenInput.value.trim()) headers.Authorization = 'Bearer ' + tokenInput.value.trim();
            const bodyEl = card.querySelector('.body-in');
            const res = await fetch(url, { method, headers, body: bodyEl ? bodyEl.value : undefined });
            const ct = res.headers.get('content-type') || '';
            const text = ct.includes('image/') ? '[Binary image: ' + ct + ', HTTP ' + res.status + ']' : await res.text();
            let formatted = text;
            try { formatted = JSON.stringify(JSON.parse(text), null, 2); } catch {}
            out.textContent = 'HTTP ' + res.status + '\\n\\n' + formatted.slice(0, 4000);
          } catch (err) {
            out.textContent = 'Request failed: ' + err.message;
          }
        });
        list.appendChild(card);
      }
    }
  </script>
</body>
</html>`;
}
