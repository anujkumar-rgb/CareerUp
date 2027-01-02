// Route table. Every screen except login sits inside the shared AppShell (top bar + sidebar).
import { Component, type ErrorInfo, type ReactNode, lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from '@/store';
import { ToastProvider, useToast } from '@/components/ui/toaster';
import { AppShell } from '@/components/layout/AppShell';
import { JobCardSkeleton, ProfileHeaderSkeleton } from '@/components/ui/skeleton';
import WaterDropOverlay from '@/components/WaterDropOverlay';
import CookieConsent from '@/components/CookieConsent';
import { RouteCurtain } from '@/components/MotionPrimitives';
import { fireConfettiBurst } from '@/lib/confetti';
import Auth from '@/pages/Auth';
import Signup from '@/pages/Signup';
import Landing from '@/pages/Landing';
import Home from '@/pages/Home';
import { Jobs, Internships } from '@/pages/Jobs';
import JobDetails from '@/pages/JobDetails';
import { Companies, CompanyDetails } from '@/pages/Companies';

const Hackathons = lazy(() => import('@/pages/Hackathons'));
const Launchpad = lazy(() => import('@/pages/Launchpad'));
const Agent = lazy(() => import('@/pages/Agent'));
const CareerToolkit = lazy(() => import('@/pages/CareerToolkit'));
const Certificates = lazy(() => import('@/pages/Certificates'));
const VerifyCertificate = lazy(() => import('@/pages/VerifyCertificate'));
const Security = lazy(() => import('@/pages/Security'));
const SystemDesign = lazy(() => import('@/pages/SystemDesign'));
const Arena = lazy(() => import('@/pages/Arena'));
const Playbooks = lazy(() => import('@/pages/Playbooks'));
const Learning = lazy(() => import('@/pages/Learning'));
const Communities = lazy(() => import('@/pages/Communities'));
const Events = lazy(() => import('@/pages/Events'));
const Messages = lazy(() => import('@/pages/Messages'));
const Notifications = lazy(() => import('@/pages/Notifications'));
const Search = lazy(() => import('@/pages/Search'));
const Premium = lazy(() => import('@/pages/Premium'));
const Network = lazy(() => import('@/pages/Network'));
const Lists = lazy(() => import('@/pages/Lists'));
const Profile = lazy(() => import('@/pages/Profile'));
const SkillGap = lazy(() => import('@/pages/SkillGap'));
const Roadmap = lazy(() => import('@/pages/Roadmap'));
const Tracker = lazy(() => import('@/pages/Tracker'));
const Resume = lazy(() => import('@/pages/Resume'));
const Quizzes = lazy(() => import('@/pages/Quizzes'));
const Mentors = lazy(() => import('@/pages/Mentors'));
const TeamFinder = lazy(() => import('@/pages/TeamFinder'));
const Campus = lazy(() => import('@/pages/Campus'));
const Explorer = lazy(() => import('@/pages/Explorer'));
const Interview = lazy(() => import('@/pages/Interview'));
const Calendar = lazy(() => import('@/pages/Calendar'));
const Referrals = lazy(() => import('@/pages/Referrals'));
const Settings = lazy(() => import('@/pages/Settings'));
const LegalPolicies = lazy(() => import('@/pages/LegalPolicies'));
const NotFound = lazy(() => import('@/pages/NotFound'));

function RequireAuth() {
  const { me, loading } = useStore();
  if (loading) return <div className="p-6"><Loading /></div>;
  return me ? <AppShell /> : <Navigate to="/login" replace />;
}

/** Shows the public Landing Home page to guests and the Command Center to signed-in builders. */
function HomeRoute() {
  const { me, loading } = useStore();
  if (loading) return <div className="p-6"><Loading /></div>;
  return me ? <AppShell /> : <Landing />;
}

/** Shows toasts for background API errors and automatically issued organization certificates. */
function ApiErrorToasts() {
  const toast = useToast();
  useEffect(() => {
    const onError = (e: Event) => toast((e as CustomEvent<string>).detail, 'error');
    const onCertAwarded = (e: Event) => {
      const cert = (e as CustomEvent<{ id?: string; field?: string; category?: string }>).detail;
      if (cert?.field) {
        fireConfettiBurst();
        toast(`CareerUp auto-issued your ${cert.category ?? 'verified'} QR certificate for "${cert.field}" (${cert.id})!`, 'success');
      }
    };
    window.addEventListener('careerup:error', onError);
    window.addEventListener('careerup:cert-awarded', onCertAwarded);
    return () => {
      window.removeEventListener('careerup:error', onError);
      window.removeEventListener('careerup:cert-awarded', onCertAwarded);
    };
  }, [toast]);
  return null;
}

function Loading() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4" aria-busy="true" aria-label="Loading content">
      <ProfileHeaderSkeleton />
      <JobCardSkeleton />
      <JobCardSkeleton />
    </div>
  );
}

function MyProfileRedirect() {
  const { me } = useStore();
  return <Navigate to={`/profile/${me?.id}`} replace />;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(_err: Error, _info: ErrorInfo) { /* captured gracefully */ }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
          <h1 className="text-xl font-bold">Something went wrong in CareerUp</h1>
          <p className="max-w-md text-sm text-muted-foreground">A temporary display error occurred. Your data is safe—click below to reload cleanly.</p>
          <button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground" onClick={() => window.location.reload()}>
            Reload CareerUp
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function RouteTransitionLayer() {
  const { pathname } = useLocation();
  // Keep curtain strictly to major route changes (auth / landing / dashboard entry)
  const bucket = pathname.startsWith('/login') || pathname.startsWith('/signup')
    ? pathname
    : pathname === '/welcome' || pathname === '/home'
      ? '/welcome'
      : '/app';
  return <RouteCurtain routeKey={bucket} />;
}

export default function App() {
  return (
    <AppErrorBoundary>
    <StoreProvider>
      <ToastProvider>
        <ApiErrorToasts />
        <WaterDropOverlay />
        <BrowserRouter>
          <CookieConsent />
          <RouteTransitionLayer />
          <Suspense fallback={<div className="p-6"><Loading /></div>}>
            <Routes>
              <Route path="/welcome" element={<Landing />} />
              <Route path="/home" element={<Landing />} />
              <Route path="/legal" element={<LegalPolicies />} />
              <Route path="/privacy" element={<LegalPolicies />} />
              <Route path="/terms" element={<LegalPolicies />} />
              <Route path="/cookies" element={<LegalPolicies />} />
              <Route path="/refund" element={<LegalPolicies />} />
              <Route path="/verify/:id" element={<VerifyCertificate />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/auth" element={<Navigate to="/login" replace />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/register" element={<Navigate to="/signup" replace />} />
              <Route path="/" element={<HomeRoute />}>
                <Route index element={<Home />} />
              </Route>
              <Route element={<RequireAuth />}>
                <Route path="agent" element={<Agent />} />
                <Route path="toolkit" element={<CareerToolkit />} />
                <Route path="certificates" element={<Certificates />} />
                <Route path="security" element={<Security />} />
                <Route path="system-design" element={<SystemDesign />} />
                <Route path="launchpad" element={<Launchpad />} />
                <Route path="arena" element={<Arena />} />
                <Route path="playbooks" element={<Playbooks />} />
                <Route path="companies" element={<Companies />} />
                <Route path="companies/:id" element={<CompanyDetails />} />
                <Route path="jobs" element={<Jobs />} />
                <Route path="jobs/:id" element={<JobDetails type="job" />} />
                <Route path="internships" element={<Internships />} />
                <Route path="internships/:id" element={<JobDetails type="internship" />} />
                <Route path="hackathons" element={<Hackathons />} />
                <Route path="learning" element={<Learning />} />
                <Route path="communities" element={<Communities />} />
                <Route path="events" element={<Events />} />
                <Route path="messages" element={<Messages />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="search" element={<Search />} />
                <Route path="premium" element={<Premium />} />
                <Route path="network" element={<Network />} />
                <Route path="lists" element={<Lists />} />
                <Route path="profile" element={<MyProfileRedirect />} />
                <Route path="profile/:id" element={<Profile />} />
                <Route path="skill-gap" element={<SkillGap />} />
                <Route path="roadmap" element={<Roadmap />} />
                <Route path="tracker" element={<Tracker />} />
                <Route path="resume" element={<Resume />} />
                <Route path="quizzes" element={<Quizzes />} />
                <Route path="mentors" element={<Mentors />} />
                <Route path="team-finder" element={<TeamFinder />} />
                <Route path="campus" element={<Campus />} />
                <Route path="explorer" element={<Explorer />} />
                <Route path="interview" element={<Interview />} />
                <Route path="calendar" element={<Calendar />} />
                <Route path="referrals" element={<Referrals />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </StoreProvider>
    </AppErrorBoundary>
  );
}
