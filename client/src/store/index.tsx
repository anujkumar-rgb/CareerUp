// Client store powered by TanStack Query + Socket.IO real-time sync + Express/MongoDB REST API.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import type {
  AccentTheme, AgentMessage, ApplicantDetails, AppState, AppStatus, Application, Certificate,
  Job, Internship, Launch, LaunchCommentKind,
  ListItem, MockSession, Playbook, Project, RoastRequest, SprintFocus, User, UserList, PostedOpportunity,
} from '@/data/types';
import { JOBS, INTERNSHIPS, ROADMAPS, loadCatalog } from '@/data/catalog';
import { ROADMAP_MILESTONES, roadmapProgress, pointsFor, streakDays } from '@/lib/rules';
import { api, ApiError, errorMessage, getToken, setToken } from '@/lib/api';

const THEME_KEY = 'careerup-theme';
const ACCENT_KEY = 'careerup-accent';
const MAX_GROUP_SIZE = 50;

const queryClientSingleton = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 10_000,
      refetchOnWindowFocus: true,
    },
  },
});

type Result = { ok: true } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });
const ok: Result = { ok: true };
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;
const nowIso = () => new Date().toISOString();
const todayDay = () => new Date().toISOString().slice(0, 10);

const emptyState = (theme: 'light' | 'dark'): AppState => ({
  users: [], sessionUserId: null, connections: [], endorsements: [], projects: [], lists: [], applications: [],
  courseProgress: {}, roadmapProgress: {}, badges: {}, communities: [], groups: [], notifications: [], messages: [],
  quizResults: [], savedSearches: [], reports: [], mentorRequests: [], teamPosts: [], referrals: [],
  postedOpportunities: [], eventRegs: {}, hackathonRegs: {}, reminders: {}, interviewNotes: {}, likedPosts: {},
  launches: [], mockSessions: [], roasts: [], playbooks: [], sprints: [], mailOutbox: [], companies: [], agentMessages: [], certificates: [], theme,
});

const initialTheme = (): 'light' | 'dark' => {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const initialAccent = (): AccentTheme => {
  try {
    const v = localStorage.getItem(ACCENT_KEY);
    if (v === 'violet' || v === 'coral' || v === 'emerald') return v;
  } catch {
    // ignore storage errors
  }
  return 'emerald';
};

function useStoreValue() {
  const qc = useQueryClient();
  const [token, setTokenState] = useState<string | null>(getToken);
  const [state, setState] = useState<AppState>(() => emptyState(initialTheme()));
  const [accent, setAccent] = useState<AccentTheme>(initialAccent);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const [catalogTick, setCatalogTick] = useState(0);
  const socketRef = useRef<Socket | null>(null);
  const inflight = useRef(0);

  const resetSession = useCallback(() => {
    setToken(null);
    setTokenState(null);
    setOnlineUserIds([]);
    setSocketConnected(false);
    setTypingUsers({});
    qc.removeQueries({ queryKey: ['careerup-state'] });
    setState((s) => emptyState(s.theme));
  }, [qc]);

  const stateQuery = useQuery({
    queryKey: ['careerup-state', token],
    queryFn: () => api.get<Omit<AppState, 'theme'>>('/state'),
    enabled: Boolean(token),
  });

  useEffect(() => {
    if (stateQuery.data && inflight.current === 0) {
      setState((s) => ({
        ...stateQuery.data,
        mailOutbox: stateQuery.data.mailOutbox ?? [],
        companies: stateQuery.data.companies ?? [],
        agentMessages: stateQuery.data.agentMessages ?? [],
        certificates: stateQuery.data.certificates ?? [],
        theme: s.theme,
      }));
    }
  }, [stateQuery.data]);

  useEffect(() => {
    if (stateQuery.error instanceof ApiError && stateQuery.error.status === 401) {
      resetSession();
    }
  }, [stateQuery.error, resetSession]);

  /** Real-time Socket.IO connection synced with TanStack Query cache */
  useEffect(() => {
    if (!token) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setSocketConnected(false);
      return;
    }
    const socket = io(window.location.origin, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('presence:list', (ids: string[]) => {
      if (Array.isArray(ids)) setOnlineUserIds(ids);
    });
    socket.on('state:sync', () => {
      if (inflight.current === 0) {
        void qc.invalidateQueries({ queryKey: ['careerup-state'] });
      }
    });
    socket.on('chat:typing', (payload: { from?: string; typing?: boolean }) => {
      if (payload?.from) {
        setTypingUsers((prev) => ({ ...prev, [payload.from!]: Boolean(payload.typing) }));
      }
    });

    return () => {
      socket.disconnect();
      if (socketRef.current === socket) socketRef.current = null;
      setSocketConnected(false);
    };
  }, [token, qc]);

  const emitTyping = useCallback((to: string, typing: boolean) => {
    socketRef.current?.emit('chat:typing', { to, typing });
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) return;
    await qc.invalidateQueries({ queryKey: ['careerup-state'] });
  }, [qc]);

  const loading = Boolean(token) && !state.sessionUserId && !stateQuery.isError;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      // Storage unavailable
    }
  }, [state.theme]);

  const sync = useCallback((call: () => Promise<unknown>) => {
    inflight.current += 1;
    call()
      .catch((e: unknown) => {
        window.dispatchEvent(new CustomEvent('careerup:error', { detail: errorMessage(e) }));
      })
      .finally(() => {
        inflight.current -= 1;
        if (inflight.current === 0) void refresh();
      });
  }, [refresh]);

  const me = useMemo(
    () => state.users.find((u) => u.id === state.sessionUserId) ?? null,
    [state.users, state.sessionUserId],
  );

  useEffect(() => {
    const next = me?.accentTheme ?? accent;
    document.documentElement.dataset.accent = next;
    try {
      localStorage.setItem(ACCENT_KEY, next);
    } catch {
      // ignore storage errors
    }
    if (me?.accentTheme && me.accentTheme !== accent) {
      setAccent(me.accentTheme);
    }
  }, [me?.accentTheme, accent]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);

  const notify = (s: AppState, userId: string, type: AppState['notifications'][number]['type'], text: string): AppState => ({
    ...s,
    notifications: [
      {
        id: uid('n'), userId, type, text, read: false, createdAt: nowIso(),
        tab: type === 'mentions' ? 'Mentions' : type === 'messages' ? 'Messages' : 'Updates',
      },
      ...s.notifications,
    ],
  });

  // ---------- derived helpers ----------
  const userById = (id: string) => state.users.find((u) => u.id === id);
  const connectionBetween = (a: string, b: string) =>
    state.connections.find((c) => (c.from === a && c.to === b) || (c.from === b && c.to === a));
  const isConnected = (a: string, b: string) => connectionBetween(a, b)?.status === 'accepted';
  const connectionsOf = (id: string) =>
    state.connections
      .filter((c) => c.status === 'accepted' && (c.from === id || c.to === id))
      .map((c) => (c.from === id ? c.to : c.from));
  const pendingIncoming = me ? state.connections.filter((c) => c.status === 'pending' && c.to === me.id) : [];

  const postedAsListings = (kind: 'job' | 'internship') =>
    state.postedOpportunities.filter((p) => p.kind === kind).map((p): Job | Internship =>
      kind === 'job'
        ? { id: p.id, title: p.title, company: p.company, location: p.location, type: 'Full-time', category: p.category, remote: false, skills: p.skills, about: `Posted by an alumnus. Apply by ${p.deadline}.`, requirements: ['See description'], benefits: ['Referral from alumni network'], url: '#', posted: 'new', verified: false }
        : { id: p.id, title: p.title, company: p.company, location: p.location, category: p.category, stipend: 'Not disclosed', duration: 'TBD', remote: false, skills: p.skills, about: `Posted by an alumnus. Apply by ${p.deadline}.`, requirements: ['See description'], benefits: ['Referral from alumni network'], url: '#', verified: false, posted: 'new', deadline: p.deadline });
  const allJobs = useMemo(() => [...(postedAsListings('job') as Job[]), ...JOBS], [state.postedOpportunities, catalogTick]);
  const allInternships = useMemo(() => [...(postedAsListings('internship') as Internship[]), ...INTERNSHIPS], [state.postedOpportunities, catalogTick]);

  const canViewProfile = (target: User) => {
    if (!me) return false;
    if (target.id === me.id) return true;
    if (target.privacy === 'everyone') return true;
    if (target.privacy === 'college') return target.college === me.college;
    return false;
  };

  const userPoints = (id: string) => {
    const steps = Object.values(state.roadmapProgress[id] ?? {}).reduce((n, d) => n + d.length, 0);
    const projects = state.projects.filter((p) => p.userId === id).length;
    const passes = state.quizResults.filter((r) => r.userId === id && r.passed).length;
    const launches = state.launches.filter((l) => l.author === id).length;
    const sprints = state.sprints.filter((sp) => sp.userId === id).length;
    const mocksCompleted = state.mockSessions.filter((m) => m.status === 'completed' && (m.host === id || m.partner === id)).length;
    const playbooks = state.playbooks.filter((p) => p.author === id).length;
    return pointsFor(steps, projects, passes, launches, sprints, mocksCompleted, playbooks);
  };

  const userStreak = (id: string) =>
    streakDays(state.sprints.filter((sp) => sp.userId === id).map((sp) => sp.day), todayDay());

  // ---------- auth ----------
  const hydrateAfterToken = async (nextToken: string) => {
    setToken(nextToken);
    setTokenState(nextToken);
    const data = await qc.fetchQuery({
      queryKey: ['careerup-state', nextToken],
      queryFn: () => api.get<Omit<AppState, 'theme'>>('/state'),
    });
    setState((s) => ({
      ...data,
      mailOutbox: data.mailOutbox ?? [],
      companies: data.companies ?? [],
      agentMessages: data.agentMessages ?? [],
      certificates: data.certificates ?? [],
      theme: s.theme,
    }));
  };

  const login = async (
    email: string,
    password: string,
  ): Promise<{ ok: true; requiresMfa?: false } | { ok: true; requiresMfa: true; challengeId: string; email: string } | { ok: false; error: string }> => {
    try {
      const res = await api.post<{ token?: string; requiresMfa?: boolean; challengeId?: string; email?: string }>('/auth/login', {
        email: email.trim(),
        password,
      });
      if (res.requiresMfa && res.challengeId) {
        return { ok: true, requiresMfa: true, challengeId: res.challengeId, email: res.email || email.trim() };
      }
      if (!res.token) return fail('Missing authentication token.');
      await hydrateAfterToken(res.token);
      return ok;
    } catch (e) {
      return fail(errorMessage(e));
    }
  };

  const verifyMfaLogin = async (challengeId: string, code: string, method: 'totp' | 'recovery' = 'totp'): Promise<Result> => {
    try {
      const { token: nextToken } = await api.post<{ token: string }>('/auth/mfa/verify', { challengeId, code: code.trim(), method });
      await hydrateAfterToken(nextToken);
      return ok;
    } catch (e) {
      return fail(errorMessage(e));
    }
  };

  type GoogleLoginOutcome =
    | { ok: true; requiresMfa?: false; isNewUser?: boolean }
    | { ok: true; requiresMfa: true; challengeId: string; email: string }
    | { ok: false; error: string };

  const loginWithGoogle = async (
    credential: string,
    extra?: { college?: string; targetRole?: string; gradYear?: number },
  ): Promise<GoogleLoginOutcome> => {
    try {
      const res = await api.post<{ token?: string; requiresMfa?: boolean; challengeId?: string; email?: string; isNewUser?: boolean }>(
        '/auth/google',
        { credential, ...extra },
      );
      if (res.requiresMfa && res.challengeId) {
        return { ok: true, requiresMfa: true, challengeId: res.challengeId, email: res.email || '' };
      }
      if (!res.token) return fail('Missing authentication token.');
      await hydrateAfterToken(res.token);
      return { ok: true, isNewUser: res.isNewUser };
    } catch (e) {
      return fail(errorMessage(e));
    }
  };

  const loginWithFirebase = async (
    idToken: string,
    extra?: { college?: string; targetRole?: string; gradYear?: number },
  ): Promise<GoogleLoginOutcome> => {
    try {
      const res = await api.post<{ token?: string; requiresMfa?: boolean; challengeId?: string; email?: string; isNewUser?: boolean }>(
        '/auth/firebase',
        { idToken, ...extra },
      );
      if (res.requiresMfa && res.challengeId) {
        return { ok: true, requiresMfa: true, challengeId: res.challengeId, email: res.email || '' };
      }
      if (!res.token) return fail('Missing authentication token.');
      await hydrateAfterToken(res.token);
      return { ok: true, isNewUser: res.isNewUser };
    } catch (e) {
      return fail(errorMessage(e));
    }
  };

  const loginWithGoogleDemo = async (payload: {
    email: string;
    name: string;
    college?: string;
    targetRole?: string;
    gradYear?: number;
  }): Promise<GoogleLoginOutcome> => {
    try {
      const res = await api.post<{ token?: string; requiresMfa?: boolean; challengeId?: string; email?: string; isNewUser?: boolean }>(
        '/auth/google/demo',
        payload,
      );
      if (res.requiresMfa && res.challengeId) {
        return { ok: true, requiresMfa: true, challengeId: res.challengeId, email: res.email || payload.email };
      }
      if (!res.token) return fail('Missing authentication token.');
      await hydrateAfterToken(res.token);
      return { ok: true, isNewUser: res.isNewUser };
    } catch (e) {
      return fail(errorMessage(e));
    }
  };
  const register = async (
    name: string,
    email: string,
    password: string,
    college: string,
    extra?: { targetRole?: string; gradYear?: number; openToInternships?: boolean },
  ): Promise<Result> => {
    try {
      await api.post('/auth/register', { name: name.trim(), email: email.trim(), password, college, ...extra });
      return ok;
    } catch (e) {
      return fail(errorMessage(e));
    }
  };
  const logout = () => resetSession();

  // ---------- profile & Multer uploads ----------
  const updateProfile = (patch: Partial<User>) => {
    if (!me) return;
    update((s) => ({ ...s, users: s.users.map((u) => (u.id === me.id ? { ...u, ...patch } : u)) }));
    sync(() => api.patch('/users/me', patch));
  };

  const uploadAvatar = async (file: File): Promise<Result> => {
    if (!me) return fail('Please log in.');
    try {
      const res = await api.upload<{ avatarUrl: string }>('/users/me/avatar', file);
      update((s) => ({ ...s, users: s.users.map((u) => (u.id === me.id ? { ...u, avatarUrl: res.avatarUrl } : u)) }));
      void refresh();
      return ok;
    } catch (e) {
      return fail(errorMessage(e));
    }
  };

  const uploadResume = async (file: File): Promise<Result> => {
    if (!me) return fail('Please log in.');
    try {
      const res = await api.upload<{ resumeName: string; resumeUrl: string }>('/users/me/resume', file);
      update((s) => ({ ...s, users: s.users.map((u) => (u.id === me.id ? { ...u, resumeName: res.resumeName, resumeUrl: res.resumeUrl } : u)) }));
      void refresh();
      return ok;
    } catch (e) {
      return fail(errorMessage(e));
    }
  };

  const setAccentTheme = (next: AccentTheme) => {
    setAccent(next);
    document.documentElement.dataset.accent = next;
    try {
      localStorage.setItem(ACCENT_KEY, next);
    } catch {
      // ignore
    }
    if (me) updateProfile({ accentTheme: next });
  };

  const addSkill = (skill: string) => {
    const clean = skill.trim();
    if (!me || !clean || me.skills.some((x) => x.toLowerCase() === clean.toLowerCase())) return;
    updateProfile({ skills: [...me.skills, clean] });
  };
  const removeSkill = (skill: string) => {
    if (!me) return;
    update((s) => ({ ...s, endorsements: s.endorsements.filter((e) => !(e.userId === me.id && e.skill === skill)) }));
    updateProfile({ skills: me.skills.filter((x) => x !== skill) });
  };

  // ---------- connections ----------
  const sendRequest = (to: string): Result => {
    if (!me || to === me.id) return fail('Cannot connect to yourself.');
    if (connectionBetween(me.id, to)?.status === 'pending' || isConnected(me.id, to)) {
      return fail('Already connected or pending.');
    }
    const id = uid('c');
    update((s) =>
      notify(
        { ...s, connections: [...s.connections.filter((c) => !((c.from === me.id && c.to === to) || (c.from === to && c.to === me.id))), { id, from: me.id, to, status: 'pending' }] },
        to, 'requests', `You have a new connection request from ${me.name}`,
      ),
    );
    sync(() => api.post('/connections', { id, to }));
    return ok;
  };
  const respondToRequest = (id: string, accept: boolean) => {
    update((s) => {
      const conn = s.connections.find((c) => c.id === id);
      const next = { ...s, connections: s.connections.map((c) => (c.id === id ? { ...c, status: accept ? ('accepted' as const) : ('rejected' as const) } : c)) };
      return accept && conn && me ? notify(next, conn.from, 'updates', `${me.name} accepted your connection request`) : next;
    });
    sync(() => api.patch(`/connections/${id}`, { accept }));
  };

  // ---------- endorsements ----------
  const endorse = (userId: string, skill: string, projectId?: string): Result => {
    if (!me) return fail('Please log in.');
    if (userId === me.id) return fail('You cannot endorse your own skill.');
    if (!isConnected(me.id, userId)) return fail('Only accepted connections can endorse a skill.');
    if (state.endorsements.some((e) => e.userId === userId && e.skill === skill && e.by === me.id)) {
      return fail('You have already endorsed this skill.');
    }
    const id = uid('e');
    update((s) =>
      notify(
        { ...s, endorsements: [...s.endorsements, { id, skill, userId, by: me.id, projectId }] },
        userId, 'updates', `${me.name} endorsed your skill: ${skill}`,
      ),
    );
    sync(() => api.post('/endorsements', { id, userId, skill, projectId }));
    return ok;
  };

  // ---------- projects ----------
  const saveProject = (p: Omit<Project, 'id' | 'userId'> & { id?: string }) => {
    if (!me) return;
    const id = p.id ?? uid('proj');
    update((s) => {
      const have = new Set(me.skills.map((x) => x.toLowerCase()));
      const extra = p.stack.filter((x) => !have.has(x.toLowerCase()));
      return {
        ...s,
        projects: p.id
          ? s.projects.map((x) => (x.id === p.id ? { ...x, ...p } : x))
          : [...s.projects, { ...p, id, userId: me.id }],
        users: extra.length ? s.users.map((u) => (u.id === me.id ? { ...u, skills: [...u.skills, ...extra] } : u)) : s.users,
      };
    });
    sync(() => api.post('/projects', { ...p, id }));
  };
  const deleteProject = (id: string) => {
    update((s) => ({ ...s, projects: s.projects.filter((p) => p.id !== id) }));
    sync(() => api.del(`/projects/${id}`));
  };

  // ---------- lists ----------
  const myLists = me ? state.lists.filter((l) => l.owner === me.id) : [];
  const createList = (name: string, kind: UserList['kind']): UserList | null => {
    if (!me || !name.trim()) return null;
    const list: UserList = { id: uid('list'), owner: me.id, name: name.trim(), kind, items: [], private: true };
    update((s) => ({ ...s, lists: [...s.lists, list] }));
    sync(() => api.post('/lists', { id: list.id, name: list.name, kind }));
    return list;
  };
  const deleteList = (id: string) => {
    update((s) => ({ ...s, lists: s.lists.filter((l) => l.id !== id) }));
    sync(() => api.del(`/lists/${id}`));
  };
  const addToList = (listId: string, item: ListItem): Result => {
    const list = state.lists.find((l) => l.id === listId);
    if (!list) return fail('List not found.');
    if (list.kind === 'people' && item.refType !== 'person') return fail('This list holds people only.');
    if (list.kind === 'listings' && item.refType === 'person') return fail('This list holds listings only.');
    if (list.items.some((i) => i.refId === item.refId && i.refType === item.refType)) return fail('Already in this list.');
    update((s) => ({ ...s, lists: s.lists.map((l) => (l.id === listId ? { ...l, items: [...l.items, item] } : l)) }));
    sync(() => api.post(`/lists/${listId}/items`, item));
    return ok;
  };
  const removeFromList = (listId: string, item: ListItem) => {
    update((s) => ({
      ...s,
      lists: s.lists.map((l) => (l.id === listId ? { ...l, items: l.items.filter((i) => !(i.refId === item.refId && i.refType === item.refType)) } : l)),
    }));
    sync(() => api.del(`/lists/${listId}/items?refType=${encodeURIComponent(item.refType)}&refId=${encodeURIComponent(item.refId)}`));
  };
  const isSaved = (refId: string) => myLists.some((l) => l.items.some((i) => i.refId === refId));

  // ---------- applications & tracker ----------
  const myApplications = me ? state.applications.filter((a) => a.userId === me.id) : [];
  const applicationFor = (jobId: string) => myApplications.find((a) => a.jobId === jobId);

  const saveListing = (jobId: string, jobType: 'job' | 'internship'): Result => {
    if (!me) return fail('Please log in.');
    if (applicationFor(jobId)) return fail('Already on your tracker.');
    const existing = myLists.find((l) => l.name === 'Saved');
    const listId = existing?.id ?? uid('list');
    const id = uid('app');
    update((s) => {
      const lists = existing
        ? s.lists
        : [...s.lists, { id: listId, owner: me.id, name: 'Saved', kind: 'listings' as const, items: [], private: true as const }];
      return {
        ...s,
        lists: lists.map((l) => (l.id === listId ? { ...l, items: [...l.items, { refType: jobType, refId: jobId }] } : l)),
        applications: [...s.applications, { id, userId: me.id, jobId, jobType, status: 'Saved', updatedAt: nowIso(), notes: '', applied: false }],
      };
    });
    sync(() => api.post('/applications/save', { id, listId, jobId, jobType }));
    return ok;
  };
  const applyTo = (jobId: string, jobType: 'job' | 'internship', applicant?: ApplicantDetails): Result => {
    if (!me) return fail('Please log in.');
    const existing = applicationFor(jobId);
    if (existing?.applied) return fail('You have already applied to this listing.');
    const id = uid('app');
    const submittedApplicant = applicant ? { ...applicant, submittedAt: nowIso() } : undefined;
    const notesFromCover = applicant?.coverNote ? `Submitted note: ${applicant.coverNote.slice(0, 300)}` : '';
    update((s) => {
      if (existing) {
        return {
          ...s,
          applications: s.applications.map((a) => (
            a.id === existing.id
              ? {
                  ...a,
                  status: 'Applied',
                  applied: true,
                  updatedAt: nowIso(),
                  ...(submittedApplicant ? { applicant: submittedApplicant } : {}),
                  ...(!a.notes && notesFromCover ? { notes: notesFromCover } : {}),
                }
              : a
          )),
        };
      }
      const app: Application = {
        id,
        userId: me.id,
        jobId,
        jobType,
        status: 'Applied',
        updatedAt: nowIso(),
        notes: notesFromCover,
        applied: true,
        ...(submittedApplicant ? { applicant: submittedApplicant } : {}),
      };
      return { ...s, applications: [...s.applications, app] };
    });
    sync(() => api.post('/applications/apply', { id, jobId, jobType, ...(applicant ? { applicant } : {}) }));
    return ok;
  };
  const moveApplication = (id: string, status: AppStatus) => {
    update((s) => ({
      ...s,
      applications: s.applications.map((a) => (a.id === id ? { ...a, status, applied: status !== 'Saved' ? true : a.applied, updatedAt: nowIso() } : a)),
    }));
    sync(() => api.patch(`/applications/${id}`, { status }));
  };
  const setApplicationNotes = (id: string, notes: string) => {
    update((s) => ({ ...s, applications: s.applications.map((a) => (a.id === id ? { ...a, notes } : a)) }));
    sync(() => api.patch(`/applications/${id}`, { notes }));
  };
  const removeApplication = (id: string) => {
    update((s) => ({ ...s, applications: s.applications.filter((a) => a.id !== id) }));
    sync(() => api.del(`/applications/${id}`));
  };

  // ---------- learning / roadmap ----------
  const announceAwardedCert = (res: unknown) => {
    const awarded = (res as { awardedCertificate?: { isNew?: boolean; upgraded?: boolean; certificate?: Certificate } } | null)?.awardedCertificate;
    if (awarded?.certificate && (awarded.isNew || awarded.upgraded)) {
      window.dispatchEvent(new CustomEvent('careerup:cert-awarded', { detail: awarded.certificate }));
    }
  };

  const setCourseProgress = (courseId: string, status: 'started' | 'completed' | null) => {
    if (!me) return;
    update((s) => {
      const mine = { ...(s.courseProgress[me.id] ?? {}) };
      if (status) mine[courseId] = status; else delete mine[courseId];
      return { ...s, courseProgress: { ...s.courseProgress, [me.id]: mine } };
    });
    sync(async () => {
      const res = await api.put(`/progress/courses/${encodeURIComponent(courseId)}`, { status });
      announceAwardedCert(res);
    });
  };
  const roadmapDone = (role: string) => (me ? state.roadmapProgress[me.id]?.[role] ?? [] : []);
  const toggleRoadmapStep = (role: string, idx: number) => {
    if (!me) return;
    update((s) => {
      const mine = { ...(s.roadmapProgress[me.id] ?? {}) };
      const done = new Set(mine[role] ?? []);
      if (done.has(idx)) done.delete(idx); else done.add(idx);
      mine[role] = Array.from(done).sort((a, b) => a - b);
      const total = ROADMAPS.find((r) => r.role === role)?.steps.length ?? 0;
      const pct = roadmapProgress(done.size, total);
      const earned = ROADMAP_MILESTONES.filter((m) => pct >= m).map((m) => `${role} · ${m}%`);
      const keep = (s.badges[me.id] ?? []).filter((b) => !b.startsWith(`${role} · `));
      return {
        ...s,
        roadmapProgress: { ...s.roadmapProgress, [me.id]: mine },
        badges: { ...s.badges, [me.id]: [...keep, ...earned] },
      };
    });
    sync(async () => {
      const res = await api.post(`/progress/roadmaps/${encodeURIComponent(role)}/steps/${idx}/toggle`);
      announceAwardedCert(res);
    });
  };

  // ---------- communities & groups ----------
  const joinCommunity = (id: string) => {
    if (!me) return;
    update((s) => ({ ...s, communities: s.communities.map((c) => (c.id === id && !c.members.includes(me.id) ? { ...c, members: [...c.members, me.id] } : c)) }));
    sync(() => api.post(`/communities/${id}/join`));
  };
  const leaveCommunity = (id: string) => {
    if (!me) return;
    update((s) => ({ ...s, communities: s.communities.map((c) => (c.id === id ? { ...c, members: c.members.filter((m) => m !== me.id) } : c)) }));
    sync(() => api.post(`/communities/${id}/leave`));
  };
  const createCommunity = (name: string, description: string, topic: string, tag?: 'study') => {
    if (!me || !name.trim()) return;
    const id = uid('com');
    update((s) => ({ ...s, communities: [{ id, name: name.trim(), topic, admin: me.id, members: [me.id], baseMembers: 0, description, posts: [], tag }, ...s.communities] }));
    sync(() => api.post('/communities', { id, name: name.trim(), description, topic, tag }));
  };
  const postInCommunity = (id: string, text: string): Result => {
    if (!me || !text.trim()) return fail('Write something first.');
    const c = state.communities.find((x) => x.id === id);
    if (!c?.members.includes(me.id)) return fail('Join the community to post.');
    const postId = uid('p');
    update((s) => ({ ...s, communities: s.communities.map((x) => (x.id === id ? { ...x, posts: [{ id: postId, author: me.id, text: text.trim(), createdAt: nowIso() }, ...x.posts] } : x)) }));
    sync(() => api.post(`/communities/${id}/posts`, { id: postId, text: text.trim() }));
    return ok;
  };
  const createGroup = (name: string, description: string) => {
    if (!me || !name.trim()) return;
    const id = uid('grp');
    update((s) => ({ ...s, groups: [{ id, name: name.trim(), description, owner: me.id, members: [me.id], posts: [] }, ...s.groups] }));
    sync(() => api.post('/groups', { id, name: name.trim(), description }));
  };
  const addGroupMember = (groupId: string, userId: string): Result => {
    const g = state.groups.find((x) => x.id === groupId);
    if (!me || !g || g.owner !== me.id) return fail('Only the owner can add members.');
    if (!isConnected(me.id, userId)) return fail('Only your accepted connections can be added.');
    if (g.members.includes(userId)) return fail('Already a member.');
    if (g.members.length >= MAX_GROUP_SIZE) return fail('Group is full.');
    update((s) => notify({ ...s, groups: s.groups.map((x) => (x.id === groupId ? { ...x, members: [...x.members, userId] } : x)) }, userId, 'updates', `${me.name} added you to the group ${g.name}`));
    sync(() => api.post(`/groups/${groupId}/members`, { userId }));
    return ok;
  };
  const postInGroup = (groupId: string, text: string): Result => {
    const g = state.groups.find((x) => x.id === groupId);
    if (!me || !g?.members.includes(me.id)) return fail('Only members can post.');
    if (!text.trim()) return fail('Write something first.');
    const postId = uid('p');
    update((s) => ({ ...s, groups: s.groups.map((x) => (x.id === groupId ? { ...x, posts: [{ id: postId, author: me.id, text: text.trim(), createdAt: nowIso() }, ...x.posts] } : x)) }));
    sync(() => api.post(`/groups/${groupId}/posts`, { id: postId, text: text.trim() }));
    return ok;
  };

  // ---------- notifications & messages ----------
  const markNotification = (id: string) => {
    update((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
    sync(() => api.patch(`/notifications/${id}/read`));
  };
  const markAllNotifications = () => {
    if (!me) return;
    update((s) => ({ ...s, notifications: s.notifications.map((n) => (n.userId === me.id ? { ...n, read: true } : n)) }));
    sync(() => api.post('/notifications/read-all'));
  };
  const myNotifications = me ? state.notifications.filter((n) => n.userId === me.id) : [];
  const unreadCount = myNotifications.filter((n) => !n.read).length;
  const sendMessage = (to: string, text: string): Result => {
    if (!me || !text.trim()) return fail('Type a message.');
    const id = uid('m');
    update((s) => ({ ...s, messages: [...s.messages, { id, from: me.id, to, text: text.trim(), createdAt: nowIso() }] }));
    sync(() => api.post('/messages', { id, to, text: text.trim() }));
    return ok;
  };

  // ---------- quizzes ----------
  const submitQuiz = (skill: string, score: number, total: number, passMark: number, responses: { text: string; choice: number }[] = []) => {
    if (!me) return false;
    const passed = (score / total) * 100 >= passMark;
    const id = uid('qr');
    update((s) => ({
      ...s,
      quizResults: [...s.quizResults, { id, userId: me.id, skill, score, total, passed, date: nowIso() }],
      badges: passed && !(s.badges[me.id] ?? []).includes(`${skill} Quiz Pass`)
        ? { ...s.badges, [me.id]: [...(s.badges[me.id] ?? []), `${skill} Quiz Pass`] }
        : s.badges,
    }));
    sync(async () => {
      const res = await api.post(`/quizzes/${encodeURIComponent(skill)}/submit`, { id, responses });
      announceAwardedCert(res);
    });
    return passed;
  };

  // ---------- trust & settings ----------
  const addSavedSearch = (kind: 'job' | 'internship', q: string, category: string, location: string) => {
    if (!me) return;
    const pool = kind === 'job' ? allJobs : allInternships;
    const id = uid('ss');
    update((s) => ({ ...s, savedSearches: [...s.savedSearches, { id, userId: me.id, kind, q, category, location, seen: pool.map((x) => x.id) }] }));
    sync(() => api.post('/saved-searches', { id, kind, q, category, location }));
  };
  const removeSavedSearch = (id: string) => {
    update((s) => ({ ...s, savedSearches: s.savedSearches.filter((x) => x.id !== id) }));
    sync(() => api.del(`/saved-searches/${id}`));
  };
  const reportListing = (listingId: string, reason: string) => {
    if (!me) return;
    const id = uid('r');
    update((s) => ({ ...s, reports: [...s.reports, { id, userId: me.id, listingId, reason, createdAt: nowIso() }] }));
    sync(() => api.post('/reports', { id, listingId, reason }));
  };

  // ---------- mentors, team finder, referrals, posting ----------
  const becomeMentor = (areas: string[]) => updateProfile({ isMentor: true, mentorAreas: areas });
  const requestMentor = (mentorId: string, message: string) => {
    if (!me) return;
    const id = uid('mr');
    update((s) => notify({ ...s, mentorRequests: [...s.mentorRequests, { id, from: me.id, mentorId, message, createdAt: nowIso() }] }, mentorId, 'updates', `${me.name} sent you a mentorship request`));
    sync(() => api.post('/mentor-requests', { id, mentorId, message }));
  };
  const addTeamPost = (hackathonId: string, needs: string[], text: string) => {
    if (!me) return;
    const id = uid('tp');
    update((s) => ({ ...s, teamPosts: [{ id, hackathonId, author: me.id, needs, text, replies: [] }, ...s.teamPosts] }));
    sync(() => api.post('/team-posts', { id, hackathonId, needs, text }));
  };
  const replyTeamPost = (id: string, text: string) => {
    if (!me || !text.trim()) return;
    const replyId = uid('p');
    update((s) => ({ ...s, teamPosts: s.teamPosts.map((t) => (t.id === id ? { ...t, replies: [...t.replies, { id: replyId, author: me.id, text: text.trim(), createdAt: nowIso() }] } : t)) }));
    sync(() => api.post(`/team-posts/${id}/replies`, { id: replyId, text: text.trim() }));
  };
  const requestReferral = (alumnusId: string, jobId: string, note: string) => {
    if (!me) return;
    const id = uid('rf');
    update((s) => notify({ ...s, referrals: [...s.referrals, { id, from: me.id, alumnusId, jobId, note, status: 'Requested' }] }, alumnusId, 'updates', `${me.name} requested a referral`));
    sync(() => api.post('/referrals', { id, alumnusId, jobId, note }));
  };
  const postOpportunity = (p: Omit<PostedOpportunity, 'id' | 'author' | 'createdAt'>) => {
    if (!me) return;
    const created: PostedOpportunity = { ...p, id: uid('post'), author: me.id, createdAt: nowIso() };
    update((s) => ({ ...s, postedOpportunities: [created, ...s.postedOpportunities] }));
    sync(() => api.post('/opportunities', created));
  };
  const registerEvent = (id: string, details?: ApplicantDetails) => {
    if (!me) return;
    update((s) => ({ ...s, eventRegs: { ...s.eventRegs, [me.id]: Array.from(new Set([...(s.eventRegs[me.id] ?? []), id])) } }));
    sync(() => api.post(`/registrations/events/${encodeURIComponent(id)}`, details ? { details } : undefined));
  };
  const registerHackathon = (id: string, details?: ApplicantDetails) => {
    if (!me) return;
    update((s) => ({ ...s, hackathonRegs: { ...s.hackathonRegs, [me.id]: Array.from(new Set([...(s.hackathonRegs[me.id] ?? []), id])) } }));
    sync(() => api.post(`/registrations/hackathons/${encodeURIComponent(id)}`, details ? { details } : undefined));
  };
  const toggleReminder = (id: string) => {
    if (!me) return;
    update((s) => {
      const cur = new Set(s.reminders[me.id] ?? []);
      if (cur.has(id)) cur.delete(id); else cur.add(id);
      return { ...s, reminders: { ...s.reminders, [me.id]: Array.from(cur) } };
    });
    sync(() => api.post(`/reminders/${encodeURIComponent(id)}/toggle`));
  };
  const setInterviewNote = (role: string, q: string, rating: number, note: string) => {
    if (!me) return;
    update((s) => ({
      ...s,
      interviewNotes: { ...s.interviewNotes, [`${me.id}:${role}`]: { ...(s.interviewNotes[`${me.id}:${role}`] ?? {}), [q]: { rating, note } } },
    }));
    sync(() => api.put('/interview-notes', { role, question: q, rating, note }));
  };
  const respondReferral = (id: string, status: 'Accepted' | 'Declined') => {
    update((s) => {
      const r = s.referrals.find((x) => x.id === id);
      const next = { ...s, referrals: s.referrals.map((x) => (x.id === id ? { ...x, status } : x)) };
      return r && me ? notify(next, r.from, 'updates', `${me.name} ${status.toLowerCase()} your referral request`) : next;
    });
    sync(() => api.patch(`/referrals/${id}`, { status }));
  };

  // ---------- Original CareerUp Features ----------
  const createLaunch = (input: Omit<Launch, 'id' | 'author' | 'upvotes' | 'comments' | 'createdAt'>): Result => {
    if (!me) return fail('Please log in.');
    if (!input.title.trim() || !input.tagline.trim() || !input.buildLog.trim()) {
      return fail('Title, tagline, and build log are required.');
    }
    const created: Launch = { ...input, id: uid('launch'), author: me.id, upvotes: [me.id], comments: [], createdAt: nowIso() };
    update((s) => {
      const have = new Set(me.skills.map((x) => x.toLowerCase()));
      const extra = input.techStack.filter((x) => !have.has(x.toLowerCase()));
      return {
        ...s,
        launches: [created, ...s.launches],
        users: extra.length ? s.users.map((u) => (u.id === me.id ? { ...u, skills: [...u.skills, ...extra] } : u)) : s.users,
      };
    });
    sync(() => api.post('/launches', created));
    return ok;
  };
  const toggleLaunchUpvote = (launchId: string) => {
    if (!me) return;
    update((s) => ({
      ...s,
      launches: s.launches.map((l) => {
        if (l.id !== launchId) return l;
        const has = l.upvotes.includes(me.id);
        return { ...l, upvotes: has ? l.upvotes.filter((x) => x !== me.id) : [...l.upvotes, me.id] };
      }),
    }));
    sync(() => api.post(`/launches/${launchId}/upvote`));
  };
  const commentOnLaunch = (launchId: string, kind: LaunchCommentKind, text: string): Result => {
    if (!me || !text.trim()) return fail('Write your feedback first.');
    const id = uid('lc');
    update((s) => ({
      ...s,
      launches: s.launches.map((l) => (l.id === launchId
        ? { ...l, comments: [{ id, author: me.id, kind, text: text.trim(), createdAt: nowIso() }, ...l.comments] }
        : l)),
    }));
    sync(() => api.post(`/launches/${launchId}/comments`, { id, kind, text: text.trim() }));
    return ok;
  };
  const deleteLaunch = (launchId: string) => {
    update((s) => ({ ...s, launches: s.launches.filter((l) => l.id !== launchId) }));
    sync(() => api.del(`/launches/${launchId}`));
  };

  const createMockSession = (input: Omit<MockSession, 'id' | 'host' | 'partner' | 'status' | 'takeaways' | 'createdAt'>): Result => {
    if (!me) return fail('Please log in.');
    if (!input.scheduledAt.trim()) return fail('Choose a date and time.');
    const created: MockSession = { ...input, id: uid('mock'), host: me.id, partner: '', status: 'open', takeaways: '', createdAt: nowIso() };
    update((s) => ({ ...s, mockSessions: [created, ...s.mockSessions] }));
    sync(() => api.post('/mock-sessions', created));
    return ok;
  };
  const bookMockSession = (sessionId: string): Result => {
    if (!me) return fail('Please log in.');
    const session = state.mockSessions.find((m) => m.id === sessionId);
    if (!session || session.status !== 'open') return fail('This slot is no longer open.');
    if (session.host === me.id) return fail('Cannot book your own slot.');
    update((s) => ({
      ...s,
      mockSessions: s.mockSessions.map((m) => (m.id === sessionId ? { ...m, partner: me.id, status: 'booked' as const } : m)),
    }));
    sync(() => api.post(`/mock-sessions/${sessionId}/book`));
    return ok;
  };
  const completeMockSession = (sessionId: string, takeaways: string) => {
    if (!me) return;
    update((s) => ({
      ...s,
      mockSessions: s.mockSessions.map((m) => (m.id === sessionId ? { ...m, status: 'completed' as const, takeaways } : m)),
    }));
    sync(() => api.patch(`/mock-sessions/${sessionId}/complete`, { takeaways }));
  };
  const deleteMockSession = (sessionId: string) => {
    update((s) => ({ ...s, mockSessions: s.mockSessions.filter((m) => m.id !== sessionId) }));
    sync(() => api.del(`/mock-sessions/${sessionId}`));
  };

  const createRoast = (input: Omit<RoastRequest, 'id' | 'author' | 'feedbacks' | 'createdAt'>): Result => {
    if (!me) return fail('Please log in.');
    if (!input.title.trim() || !input.highlights.trim()) return fail('Title and highlights are required.');
    const created: RoastRequest = { ...input, id: uid('roast'), author: me.id, feedbacks: [], createdAt: nowIso() };
    update((s) => ({ ...s, roasts: [created, ...s.roasts] }));
    sync(() => api.post('/roasts', created));
    return ok;
  };
  const addRoastFeedback = (roastId: string, strength: string, improvement: string, score: number): Result => {
    if (!me || !strength.trim() || !improvement.trim()) return fail('Share both a strength and an improvement tip.');
    const id = uid('rfb');
    update((s) => ({
      ...s,
      roasts: s.roasts.map((r) => (r.id === roastId
        ? { ...r, feedbacks: [{ id, author: me.id, strength: strength.trim(), improvement: improvement.trim(), score, createdAt: nowIso() }, ...r.feedbacks] }
        : r)),
    }));
    sync(() => api.post(`/roasts/${roastId}/feedback`, { id, strength: strength.trim(), improvement: improvement.trim(), score }));
    return ok;
  };

  const createPlaybook = (input: Omit<Playbook, 'id' | 'author' | 'college' | 'helpful' | 'createdAt'>): Result => {
    if (!me) return fail('Please log in.');
    if (!input.company.trim() || !input.role.trim() || !input.tips.trim()) return fail('Company, role, and tips are required.');
    const created: Playbook = { ...input, id: uid('pb'), author: me.id, college: me.college, helpful: [me.id], createdAt: nowIso() };
    update((s) => ({ ...s, playbooks: [created, ...s.playbooks] }));
    sync(() => api.post('/playbooks', created));
    return ok;
  };
  const togglePlaybookHelpful = (playbookId: string) => {
    if (!me) return;
    update((s) => ({
      ...s,
      playbooks: s.playbooks.map((p) => {
        if (p.id !== playbookId) return p;
        const has = p.helpful.includes(me.id);
        return { ...p, helpful: has ? p.helpful.filter((x) => x !== me.id) : [...p.helpful, me.id] };
      }),
    }));
    sync(() => api.post(`/playbooks/${playbookId}/helpful`));
  };

  const logSprint = (focus: SprintFocus, minutes: number, note: string): Result => {
    if (!me) return fail('Please log in.');
    if (!note.trim()) return fail('Write what you worked on today.');
    const day = todayDay();
    const id = `sp:${me.id}:${day}`;
    const entry = { id, userId: me.id, day, focus, minutes, note: note.trim(), createdAt: nowIso() };
    update((s) => ({
      ...s,
      sprints: [entry, ...s.sprints.filter((sp) => !(sp.userId === me.id && sp.day === day))],
    }));
    sync(() => api.post('/sprints', { day, focus, minutes, note: note.trim() }));
    return ok;
  };

  // ---------- Real Companies Hub & Live Greenhouse ATS Sync ----------
  const toggleFollowCompany = (companyId: string) => {
    if (!me) return;
    update((s) => ({
      ...s,
      companies: s.companies.map((c) => {
        if (c.id !== companyId) return c;
        const has = c.followers.includes(me.id);
        return { ...c, followers: has ? c.followers.filter((x) => x !== me.id) : [...c.followers, me.id] };
      }),
    }));
    sync(() => api.post(`/companies/${companyId}/follow`));
  };

  const syncLiveCompanies = async (): Promise<{ ok: true; syncedJobs: number; syncedInternships: number; companiesSynced: string[] } | { ok: false; error: string }> => {
    try {
      const res = await api.post<{ ok: true; syncedJobs: number; syncedInternships: number; companiesSynced: string[] }>('/companies/sync-live');
      await loadCatalog();
      setCatalogTick((n) => n + 1);
      await refresh();
      return res;
    } catch (e) {
      return { ok: false, error: errorMessage(e) };
    }
  };

  // ---------- CareerPilot AI Student Agent ----------
  const askAgent = async (message: string): Promise<{ ok: true; mutated: boolean } | { ok: false; error: string }> => {
    if (!me || !message.trim()) return { ok: false, error: 'Type a message first.' };
    const optimistic: AgentMessage = {
      id: uid('ag'),
      userId: me.id,
      role: 'user',
      text: message.trim(),
      engine: 'user',
      toolsUsed: [],
      actions: [],
      mutated: false,
      createdAt: nowIso(),
    };
    update((s) => ({ ...s, agentMessages: [...s.agentMessages, optimistic] }));
    try {
      const res = await api.post<{ ok: true; userMessage: AgentMessage; assistantMessage: AgentMessage; mutated: boolean }>(
        '/agent/chat',
        { message: message.trim() },
      );
      update((s) => ({
        ...s,
        agentMessages: [...s.agentMessages.filter((m) => m.id !== optimistic.id), res.userMessage, res.assistantMessage],
      }));
      if (res.mutated) await refresh();
      return { ok: true, mutated: res.mutated };
    } catch (e) {
      update((s) => ({ ...s, agentMessages: s.agentMessages.filter((m) => m.id !== optimistic.id) }));
      return { ok: false, error: errorMessage(e) };
    }
  };

  const clearAgentHistory = () => {
    update((s) => ({ ...s, agentMessages: [] }));
    sync(() => api.del('/agent/history'));
  };

  // ---------- Organization-Issued Certificates & QR Credentials ----------
  const syncCertificates = async (): Promise<{ ok: true; newlyIssuedCount: number; newlyIssued: Certificate[] } | { ok: false; error: string }> => {
    if (!me) return { ok: false, error: 'Please sign in first.' };
    try {
      const res = await api.post<{ ok: true; newlyIssuedCount: number; newlyIssued: Certificate[]; certificates: Certificate[] }>('/certificates/sync', {});
      await refresh();
      return { ok: true, newlyIssuedCount: res.newlyIssuedCount, newlyIssued: res.newlyIssued };
    } catch (e) {
      return { ok: false, error: errorMessage(e) };
    }
  };

  const deleteAccount = () => {
    if (!me) return;
    void api.del('/users/me').catch((e: unknown) => {
      window.dispatchEvent(new CustomEvent('careerup:error', { detail: errorMessage(e) }));
    });
    resetSession();
  };
  const toggleTheme = () => update((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));

  return {
    state, me, loading, accent, setAccentTheme, onlineUserIds, socketConnected, typingUsers, emitTyping,
    update, userById, connectionBetween, isConnected, connectionsOf, pendingIncoming,
    allJobs, allInternships, canViewProfile, userPoints, userStreak, login, verifyMfaLogin, loginWithGoogle, loginWithFirebase, loginWithGoogleDemo, register, logout,
    updateProfile, uploadAvatar, uploadResume, addSkill, removeSkill, sendRequest, respondToRequest, endorse, saveProject,
    deleteProject, myLists, createList, deleteList, addToList, removeFromList, isSaved,
    myApplications, applicationFor, saveListing, applyTo, moveApplication, setApplicationNotes,
    removeApplication, setCourseProgress, roadmapDone, toggleRoadmapStep, joinCommunity,
    leaveCommunity, createCommunity, postInCommunity, createGroup, addGroupMember, postInGroup,
    markNotification, markAllNotifications, myNotifications, unreadCount, sendMessage, submitQuiz,
    addSavedSearch, removeSavedSearch, reportListing, becomeMentor, requestMentor, addTeamPost,
    replyTeamPost, requestReferral, postOpportunity, registerEvent, registerHackathon,
    toggleReminder, setInterviewNote, toggleTheme, respondReferral, deleteAccount,
    createLaunch, toggleLaunchUpvote, commentOnLaunch, deleteLaunch,
    createMockSession, bookMockSession, completeMockSession, deleteMockSession,
    createRoast, addRoastFeedback, createPlaybook, togglePlaybookHelpful, logSprint,
    toggleFollowCompany, syncLiveCompanies, askAgent, clearAgentHistory,
    syncCertificates,
  };
}

type Store = ReturnType<typeof useStoreValue>;
const StoreContext = createContext<Store | null>(null);

function StoreInner({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClientSingleton}>
      <StoreInner>{children}</StoreInner>
    </QueryClientProvider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
