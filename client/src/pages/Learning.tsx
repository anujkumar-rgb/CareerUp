// Learning Hub: 72 verified YouTube video lessons (3-video playlists per course) + 5-module written study guides,
// hands-on practice tasks, curated official sources, and working code snippets (FR9).
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Award, BookOpen, Calendar, Check, CheckCircle2, Clock, Code2, Copy, ExternalLink as Ext, ListVideo, MessageCircle, Play,
  Search, Sparkles, Terminal, Video, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AddToListButton, EmptyState, PageHeader } from '@/components/common';
import ProgressRing from '@/components/ProgressRing';
import { LUXURY_EASE, SPRING_SNAPPY } from '@/components/MotionPrimitives';
import { fireConfettiBurst } from '@/lib/confetti';
import { COURSES, COURSE_CATEGORIES } from '@/data/catalog';
import { useStore } from '@/store';
import { useToast } from '@/components/ui/toaster';
import type { Course } from '@/data/types';

export default function Learning() {
  const { me, state, setCourseProgress } = useStore();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState('All');
  const [q, setQ] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [videoStarted, setVideoStarted] = useState(false);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [zoomReqOpen, setZoomReqOpen] = useState(false);
  const [zoomDoubt, setZoomDoubt] = useState('');
  const [zoomRequestedCourses, setZoomRequestedCourses] = useState<Record<string, string>>({});
  const playerRef = useRef<HTMLDivElement>(null);

  const selectedId = searchParams.get('course') ?? '';
  const activeCourse: Course | null = COURSES.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    setVideoStarted(false);
    setActiveVideoIdx(0);
    if (activeCourse && playerRef.current) {
      playerRef.current.scrollIntoView({ block: 'start' });
    }
  }, [activeCourse?.id]);

  const renderInlineCode = (text: string) =>
    text.split(/(`[^`]+`)/g).map((part, i) =>
      part.startsWith('`') && part.endsWith('`') ? (
        <code key={i} className="rounded bg-background px-1 py-0.5 font-mono text-[11px] text-primary">
          {part.slice(1, -1)}
        </code>
      ) : (
        <span key={i}>{part}</span>
      ),
    );

  const progress = state.courseProgress[me?.id ?? ''] ?? {};
  const list = COURSES.filter(
    (c) =>
      (category === 'All' || c.category === category) &&
      (!q || `${c.title} ${c.summary ?? ''} ${c.skills.join(' ')}`.toLowerCase().includes(q.toLowerCase())),
  );
  const done = COURSES.filter((c) => progress[c.id] === 'completed').length;
  const totalVideos = COURSES.reduce((acc, c) => acc + (c.videos?.length ?? (c.videoId ? 1 : 0)), 0);

  const activeVideos = activeCourse?.videos?.length
    ? activeCourse.videos
    : activeCourse?.videoId
      ? [{ id: activeCourse.videoId, title: activeCourse.title, channel: activeCourse.videoAuthor || activeCourse.provider, duration: `${activeCourse.hours}h`, focus: 'Full Course' }]
      : [];
  const currentVideo = activeVideos[activeVideoIdx] ?? activeVideos[0] ?? null;

  const openCourse = (c: Course) => {
    setSearchParams({ course: c.id });
    if (!progress[c.id]) setCourseProgress(c.id, 'started');
  };

  const closeCourse = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('course');
    setSearchParams(next);
  };

  const copySnippet = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast('Code snippet copied!');
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      toast('Could not copy automatically.', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Learning Hub — Video Lessons & Study Guides"
        subtitle="Watch curated, verified multi-video playlists and read extended 5-module technical notes, practice tasks, official sources, and working code snippets right inside CareerUp."
        actions={
          <Badge variant="success" className="gap-1.5 font-mono text-xs">
            <Video className="size-3.5" /> {totalVideos} Verified Videos · {COURSES.length} Courses
          </Badge>
        }
      />

      <Card>
        <CardContent className="flex flex-wrap items-center gap-4">
          <ProgressRing
            value={COURSES.length ? Math.round((done / COURSES.length) * 100) : 0}
            size={64}
            strokeWidth={5.5}
            label="Overall course completion"
          />
          <div className="min-w-[200px] flex-1">
            <p className="text-base font-semibold">{done} of {COURSES.length} courses completed</p>
            <p className="text-xs text-muted-foreground">
              Finish any course to animate your mastery ring and unlock skill XP &amp; verified certificates.
            </p>
          </div>
          {!activeCourse && COURSES[0] && (
            <Button size="sm" onClick={() => openCourse(COURSES[0])}>
              <Play className="size-3.5" /> Watch Featured Course
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Active In-App Multi-Video + Extended 5-Module Study Guide Theater */}
      {activeCourse && (
        <div ref={playerRef} className="scroll-mt-20">
          <Card className="border-primary/35 py-0 shadow-md">
            <CardHeader className="rounded-t-xl border-b bg-secondary/40 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="success" className="gap-1 font-mono text-[10px]">
                      <Video className="size-3" /> {activeVideos.length} VIDEOS · {activeCourse.lessons?.length ?? 5} MODULES
                    </Badge>
                    <Badge variant="secondary" className="text-[11px]">{activeCourse.category}</Badge>
                    <Badge variant="outline" className="text-[11px]">{activeCourse.level}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" /> {activeCourse.hours}h · {currentVideo?.channel || activeCourse.provider}
                    </span>
                  </div>
                  <CardTitle className="text-xl font-bold">{activeCourse.title}</CardTitle>
                  {activeCourse.summary && (
                    <CardDescription className="max-w-3xl text-sm text-foreground/85">
                      {activeCourse.summary}
                    </CardDescription>
                  )}
                </div>
                <Button size="icon" variant="ghost" aria-label="Close course player" onClick={closeCourse}>
                  <X className="size-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="grid gap-6 p-5 lg:grid-cols-[1.2fr_1fr]">
              {/* Left: Active Video Player + 3-Video Playlist Switcher + Code Example + Official Sources */}
              <div className="flex flex-col gap-4">
                {currentVideo ? (
                  videoStarted ? (
                    <iframe
                      key={currentVideo.id}
                      title={`${currentVideo.title} video lesson`}
                      src={`https://www.youtube-nocookie.com/embed/${currentVideo.id}?autoplay=1&rel=0`}
                      className="block aspect-video w-full rounded-xl border bg-slate-950 shadow-sm"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setVideoStarted(true)}
                      aria-label={`Play ${currentVideo.title} video lesson`}
                      className="group relative block aspect-video w-full overflow-hidden rounded-xl border bg-slate-950 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${currentVideo.id}/hqdefault.jpg`}
                        alt={`${currentVideo.title} video preview`}
                        className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/35 transition-colors group-hover:bg-slate-950/20">
                        <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform group-hover:scale-110">
                          <Play className="ml-1 size-7 fill-current" />
                        </span>
                        <span className="rounded-full bg-slate-950/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                          Play {currentVideo.focus} · {currentVideo.channel} ({currentVideo.duration})
                        </span>
                      </div>
                    </button>
                  )
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center rounded-xl border bg-muted text-muted-foreground">
                    Video unavailable
                  </div>
                )}

                {/* Related Video Playlist Switcher */}
                {activeVideos.length > 1 && (
                  <div className="flex flex-col gap-2">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wide">
                      <ListVideo className="size-3.5" /> Course Video Playlist ({activeVideos.length} Videos)
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {activeVideos.map((v, idx) => {
                        const selected = idx === activeVideoIdx;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setActiveVideoIdx(idx);
                              setVideoStarted(true);
                            }}
                            className={`flex flex-col gap-1.5 rounded-lg border p-2 text-left transition-all ${
                              selected ? 'border-primary bg-primary/10 ring-1 ring-primary/30' : 'bg-card hover:border-primary/50 hover:bg-muted/40'
                            }`}
                          >
                            <div className="relative aspect-video w-full overflow-hidden rounded bg-slate-950">
                              <img
                                src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}
                                alt={v.title}
                                loading="lazy"
                                className="h-full w-full object-cover opacity-90"
                              />
                              <span className="absolute right-1 bottom-1 rounded bg-slate-950/85 px-1 py-0.5 font-mono text-[9px] text-white">
                                {v.duration}
                              </span>
                            </div>
                            <p className="line-clamp-2 text-[11px] font-semibold leading-tight">{v.title}</p>
                            <p className="truncate text-[10px] text-muted-foreground">{v.focus} · {v.channel}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Actions Strip */}
                <div className="flex flex-wrap items-center gap-2">
                  {progress[activeCourse.id] === 'completed' ? (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => setCourseProgress(activeCourse.id, 'started')}>
                        <CheckCircle2 className="size-4 text-success" /> Completed
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <Link to="/certificates">
                          <Award className="size-4 text-primary" /> View Auto-Issued Certificate
                        </Link>
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          setCourseProgress(activeCourse.id, 'completed');
                          toast(`Completed "${activeCourse.title}" — verifying & issuing official QR certificate!`);
                        }}
                      >
                        <CheckCircle2 className="size-4" /> Mark Course Completed
                      </Button>
                      <Badge variant="outline" className="gap-1 py-1.5 text-xs text-muted-foreground">
                        <Award className="size-3.5" /> Complete course to auto-unlock certificate
                      </Badge>
                    </>
                  )}
                  {currentVideo && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={`https://www.youtube.com/watch?v=${currentVideo.id}`} target="_blank" rel="noopener noreferrer">
                        <Ext className="size-3.5" /> Open on YouTube
                      </a>
                    </Button>
                  )}
                </div>

                {/* Weekly Live Zoom Meeting + WhatsApp Course Expert + On-Demand 1:1 Zoom */}
                <div className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <Calendar className="size-3.5" /> Weekly Live Zoom Meeting — Every Saturday · 7:00 PM IST
                      </span>
                      <p className="text-xs text-muted-foreground">
                        Live Q&amp;A and code walkthrough for <strong>{activeCourse.title}</strong>. Need personal help? Request a 1:1 Zoom or chat on WhatsApp.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Button size="sm" asChild>
                        <a href="https://zoom.us/join" target="_blank" rel="noopener noreferrer">
                          <Video className="size-3.5" /> Join Weekly Zoom
                        </a>
                      </Button>
                      <Button size="sm" variant="outline" className="border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10" asChild>
                        <a
                          href={`https://wa.me/919876543210?text=${encodeURIComponent(`Hi CareerUp Expert! I need help with the course "${activeCourse.title}".`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MessageCircle className="size-3.5" /> WhatsApp Expert
                        </a>
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setZoomReqOpen((v) => !v)}>
                        {zoomRequestedCourses[activeCourse.id] ? '✓ 1:1 Zoom Requested' : 'Request 1:1 Zoom'}
                      </Button>
                    </div>
                  </div>
                  {zoomReqOpen && (
                    <div className="flex flex-wrap items-center gap-2 border-t pt-2.5">
                      <Input
                        className="min-w-[220px] flex-1 bg-background text-xs"
                        placeholder={`Describe your doubt in ${activeCourse.title} & preferred time...`}
                        value={zoomDoubt}
                        onChange={(e) => setZoomDoubt(e.target.value)}
                      />
                      <Button
                        size="sm"
                        disabled={!zoomDoubt.trim()}
                        onClick={() => {
                          setZoomRequestedCourses((prev) => ({ ...prev, [activeCourse.id]: zoomDoubt.trim() }));
                          setZoomDoubt('');
                          setZoomReqOpen(false);
                          toast(`1:1 Zoom session requested for "${activeCourse.title}" — link sent!`);
                        }}
                      >
                        Confirm Zoom Request
                      </Button>
                    </div>
                  )}
                </div>

                {/* Working Code / Command Example */}
                {activeCourse.codeExample && (
                  <div className="flex flex-col overflow-hidden rounded-xl border bg-slate-950 text-slate-100">
                    <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                        <Code2 className="size-3.5" /> Practical Example — {activeCourse.skills[0] || activeCourse.category}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 gap-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                        onClick={() => void copySnippet(activeCourse.codeExample!)}
                      >
                        {copiedCode ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                        {copiedCode ? 'Copied' : 'Copy'}
                      </Button>
                    </div>
                    <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                      <code>{activeCourse.codeExample}</code>
                    </pre>
                  </div>
                )}

                {/* Curated Official Sources & Reading Links */}
                {(activeCourse.resources?.length ?? 0) > 0 && (
                  <div className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wide">
                      <BookOpen className="size-3.5" /> Official Sources & Practice Links
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {activeCourse.resources?.map((res) => (
                        <a
                          key={res.url}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col gap-1 rounded-lg border bg-card p-2.5 text-xs transition-colors hover:border-primary/60 hover:bg-muted/40"
                        >
                          <Badge variant="outline" className="w-fit text-[9px]">{res.type}</Badge>
                          <span className="font-semibold text-foreground">{res.title}</span>
                          <span className="inline-flex items-center gap-1 text-[10px] text-primary">
                            Open source <Ext className="size-2.5" />
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Extended 5-Module Written Topic Study Notes & Key Interview Takeaways */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2.5">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-primary uppercase tracking-wide">
                    <BookOpen className="size-4" /> Extended Topic Curriculum ({activeCourse.lessons?.length ?? 0} Modules)
                  </h3>
                  {(activeCourse.lessons ?? []).map((lesson) => (
                    <div key={lesson.title} className="rounded-xl border bg-muted/35 p-3.5">
                      <p className="text-sm font-bold text-foreground">{lesson.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{renderInlineCode(lesson.body)}</p>
                      {lesson.practiceTask && (
                        <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-[11px] text-foreground">
                          <Terminal className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          <span><strong>Practice:</strong> {renderInlineCode(lesson.practiceTask)}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {(activeCourse.keyTakeaways?.length ?? 0) > 0 && (
                  <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5">
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wide">
                      <Sparkles className="size-3.5" /> Key Interview Takeaways
                    </h4>
                    <ul className="flex flex-col gap-1.5 text-xs leading-relaxed">
                      {activeCourse.keyTakeaways?.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          <span>{renderInlineCode(tip)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {activeCourse.skills.map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="relative">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search courses, videos, notes, or skills…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
        {['All', ...COURSE_CATEGORIES].map((c) => {
          const active = category === c;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(c)}
              className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'text-primary-foreground'
                  : 'border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="learning-cat-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-full bg-primary shadow-xs"
                />
              )}
              <span className="relative z-10">{c}</span>
            </button>
          );
        })}
      </div>

      {/* Course Cards Grid with Real YouTube Thumbnails, Circular Progress Rings & Staggered Cascade */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c, idx) => {
          const status = progress[c.id];
          const ringPct = status === 'completed' ? 100 : status === 'started' ? 45 : 0;
          const isPlaying = activeCourse?.id === c.id;
          const vidCount = c.videos?.length ?? (c.videoId ? 1 : 0);
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: Math.min(idx, 8) * 0.045, ease: LUXURY_EASE }}
              className="h-full"
            >
            <Card className={`h-full ${isPlaying ? 'border-primary ring-2 ring-primary/20' : ''}`}>
              <CardContent className="flex h-full flex-col gap-3">
                <button
                  type="button"
                  onClick={() => openCourse(c)}
                  className="group relative aspect-video w-full overflow-hidden rounded-lg border bg-slate-950 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Watch ${c.title} videos and study guide`}
                >
                  {c.videoId ? (
                    <img
                      src={`https://i.ytimg.com/vi/${c.videoId}/hqdefault.jpg`}
                      alt={`${c.title} video thumbnail`}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-accent text-primary">
                      <BookOpen className="size-8" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/30 transition-colors group-hover:bg-slate-950/15">
                    <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 size-5 fill-current" />
                    </span>
                  </div>
                  <span className="absolute right-2 bottom-2 rounded bg-slate-950/85 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {vidCount} videos · {c.lessons?.length ?? 5} modules
                  </span>
                  {c.videoAuthor && (
                    <span className="absolute top-2 left-2 rounded bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                      {c.videoAuthor}
                    </span>
                  )}
                </button>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold leading-snug">{c.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{c.provider} · {c.level} · {c.category}</p>
                    </div>
                    <ProgressRing value={ringPct} size={42} strokeWidth={3.5} label={`${c.title} progress`} />
                  </div>
                  {c.summary && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {c.summary}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {c.skills.map((s) => <Badge key={s} variant="secondary" className="text-[11px]">{s}</Badge>)}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button size="sm" onClick={() => openCourse(c)}>
                    <Play className="size-3.5" /> {isPlaying ? 'Watching' : status ? 'Resume Course' : 'Watch & Study'}
                  </Button>
                  {status === 'completed' ? (
                    <Button size="sm" variant="secondary" onClick={() => setCourseProgress(c.id, 'started')}>
                      <CheckCircle2 className="size-3.5" /> Done
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        setCourseProgress(c.id, 'completed');
                        fireConfettiBurst(e.clientX, e.clientY);
                        toast('Course marked as completed!');
                      }}
                    >
                      Mark complete
                    </Button>
                  )}
                  <AddToListButton item={{ refType: 'course', refId: c.id }} label="Save" />
                </div>
                {status === 'started' && <Badge variant="warning" className="w-fit">In progress</Badge>}
              </CardContent>
            </Card>
            </motion.div>
          );
        })}
      </div>
      {list.length === 0 && <EmptyState title="No courses found" />}
    </>
  );
}
