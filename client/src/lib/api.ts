// Thin fetch wrapper for the CareerUp REST API (Express + MongoDB). Sends the JWT as a Bearer token.
const TOKEN_KEY = 'careerup-token';
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY);
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method === 'POST' || method === 'PUT') {
    headers['Idempotency-Key'] = typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
  const maxAttempts = method === 'GET' ? 3 : 1;
  let res: Response | null = null;
  let lastNetworkErr = false;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    lastNetworkErr = false;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 15_000);
    try {
      res = await fetch(`${BASE}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: ctrl.signal,
      });
      if (res.ok || ![502, 503, 504].includes(res.status) || attempt === maxAttempts) break;
    } catch {
      lastNetworkErr = true;
      if (attempt === maxAttempts) break;
    } finally {
      window.clearTimeout(timer);
    }
    await new Promise((r) => setTimeout(r, attempt === 1 ? 400 : 1000));
  }

  if (lastNetworkErr || !res) {
    throw new ApiError('Cannot reach the CareerUp server. Please check your connection and retry.', 0);
  }
  if (!res.ok) {
    let message = res.statusText || 'Request failed';
    try {
      message = ((await res.json()) as { error?: string }).error ?? message;
    } catch {
      // Response had no JSON body; keep the status text.
    }
    throw new ApiError(message, res.status);
  }
  return res;
}

async function json<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await send(method, path, body);
  return (await res.json()) as T;
}

export const api = {
  get: <T = unknown>(path: string) => json<T>('GET', path),
  post: <T = unknown>(path: string, body?: unknown) => json<T>('POST', path, body ?? {}),
  put: <T = unknown>(path: string, body?: unknown) => json<T>('PUT', path, body ?? {}),
  patch: <T = unknown>(path: string, body?: unknown) => json<T>('PATCH', path, body ?? {}),
  del: <T = unknown>(path: string) => json<T>('DELETE', path),
  upload: async <T = unknown>(path: string, file: File): Promise<T> => {
    const form = new FormData();
    form.append('file', file);
    const headers: Record<string, string> = {};
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    let res: Response;
    try {
      res = await fetch(`${BASE}${path}`, { method: 'POST', headers, body: form });
    } catch {
      throw new ApiError('Cannot reach the CareerUp server. Is it running?', 0);
    }
    if (!res.ok) {
      let message = res.statusText || 'Upload failed';
      try {
        message = ((await res.json()) as { error?: string }).error ?? message;
      } catch {
        // ignore non-JSON body
      }
      throw new ApiError(message, res.status);
    }
    return (await res.json()) as T;
  },
};

/** Download a file. Data URLs open directly; server files are fetched with the auth header first. */
export async function downloadFile(url: string, filename: string) {
  let href = url;
  let revoke = false;
  if (!url.startsWith('data:')) {
    const res = await send('GET', url.replace(/^\/api/, ''));
    href = URL.createObjectURL(await res.blob());
    revoke = true;
  }
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (revoke) setTimeout(() => URL.revokeObjectURL(href), 10_000);
}
