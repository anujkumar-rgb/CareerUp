// Learning Hub: embedded verified YouTube video lessons + full written study guides, takeaways & code snippets (FR9).
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award, BookOpen, Check, CheckCircle2, Clock, Code2, Copy, ExternalLink as Ext, Play, Search, Sparkles, Video, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { AddToListButton, EmptyState, PageHeader } from '@/components/common';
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
  const playerRef = useRef<HTMLDivElement>(null);

  const selectedId = searchParams.get('course') ?? '';
  const activeCourse: Course | null = COURSES.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    setVideoStarted(false);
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
        title="Learning Hub â€” Video Lessons & Study Guides"
        subtitle="Watch curated, verified full-length video tutorials and read structured technical notes, interview takeaways, and working code snippets right inside CareerUp."
        actions={
          <Badge variant="success" className="gap-1.5 font-mono text-xs">
            <Video className="size-3.5" /> {COURSES.length} Video Courses
          </Badge>
        }
      />

      <Card>
        <CardContent className="flex flex-wrap items-center gap-4">
          <BookOpen className="size-6 shrink-0 text-primary" />
          <div className="min-w-[200px] flex-1">
            <p className="text-sm font-medium">{done} of {COURSES.length} courses completed</p>
            <Progress value={COURSES.length ? Math.round((done / COURSES.length) * 100) : 0} className="mt-2" aria-label="Course completion" />
          </div>
          {!activeCourse && COURSES[0] && (
            <Button size="sm" onClick={() => openCourse(COURSES[0])}>
              <Play className="size-3.5" /> Watch Featured Course
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Active In-App Video + Written Study Guide Theater */}
      {activeCourse && (
        <div ref={playerRef} className="scroll-mt-20">
          <Card className="border-primary/35 py-0 shadow-md">
            <CardHeader className="rounded-t-xl border-b bg-secondary/40 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="success" className="gap-1 font-mono text-[10px]">
                      <Video className="size-3" /> VIDEO + STUDY GUIDE
                    </Badge>
                    <Badge variant="secondary" className="text-[11px]">{activeCourse.category}</Badge>
                    <Badge variant="outline" className="text-[11px]">{activeCourse.level}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" /> {activeCourse.hours}h Â· {activeCourse.videoAuthor || activeCourse.provider}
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

            <CardContent className="grid gap-6 p-5 lg:grid-cols-[1.25fr_1fr]">
              {/* Left: Real Embedded YouTube Player + Code Example */}
              <div className="flex flex-col gap-4">
                {activeCourse.videoId ? (
                  videoStarted ? (
                    <iframe
                      key={activeCourse.videoId}
                      title={`${activeCourse.title} video lesson`}
                      src={`https://www.youtube-nocookie.com/embed/${activeCourse.videoId}?autoplay=1&rel=0`}
                      className="block aspect-video w-full rounded-xl border bg-slate-950 shadow-sm"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setVideoStarted(true)}
                      aria-label={`Play ${activeCourse.title} video lesson`}
                      className="group relative block aspect-video w-full overflow-hidden rounded-xl border bg-slate-950 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${activeCourse.videoId}/hqdefault.jpg`}
                        alt={`${activeCourse.title} video preview`}
                        className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/35 transition-colors group-hover:bg-slate-950/20">
                        <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform group-hover:scale-110">
                          <Play className="ml-1 size-7 fill-current" />
                        </span>
                        <span className="rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                          Play Video Lesson Â· {activeCourse.videoAuthor || activeCourse.provider}
                        </span>
                      </div>
                    </button>
                  )
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center rounded-xl border bg-muted text-muted-foreground">
                    Video unavailable
                  </div>
                )}

                {/* Actions Strip */}
                <div className="flex flex-wrap items-center gap-2">
                  {progress[activeCourse.id] === 'completed' ? (
                    <Button size="sm" variant="secondary" onClick={() => setCourseProgress(activeCourse.id, 'started')}>
                      <CheckCircle2 className="size-4 text-success" /> Completed
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => {
                        setCourseProgress(activeCourse.id, 'completed');
                        toast(`Completed "${activeCourse.title}"!`);
                      }}
                    >
                      <CheckCircle2 className="size-4" /> Mark Course Completed
                    </Button>
                  )}
                  <Button size="sm" variant="outline" asChild>
                    <Link to="/certificates">
                      <Award className="size-4" /> Claim QR Certificate
                    </Link>
                  </Button>
                  {activeCourse.videoId && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={`https://www.youtube.com/watch?v=${activeCourse.videoId}`} target="_blank" rel="noopener noreferrer">
                        <Ext className="size-3.5" /> Open on YouTube
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" asChild>
                    <a href={activeCourse.url} target="_blank" rel="noopener noreferrer">
                      <BookOpen className="size-3.5" /> Official Docs
                    </a>
                  </Button>
                </div>

                {/* Working Code / Command Example */}
                {activeCourse.codeExample && (
                  <div className="flex flex-col overflow-hidden rounded-xl border bg-slate-950 text-slate-100">
                    <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                        <Code2 className="size-3.5" /> Practical Example â€” {activeCourse.skills[0] || activeCourse.category}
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
              </div>

              {/* Right: Written Topic Study Notes & Key Interview Takeaways */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-primary uppercase tracking-wide">
                    <BookOpen className="size-4" /> Topic Study Notes
                  </h3>
                  {(activeCourse.lessons ?? []).map((lesson) => (
                    <div key={lesson.title} className="rounded-xl border bg-muted/35 p-3.5">
                      <p className="text-sm font-bold text-foreground">{lesson.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{renderInlineCode(lesson.body)}</p>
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
        <Input className="pl-9" placeholder="Search courses, videos, notes, or skillsâ€¦" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Category filter">
        {['All', ...COURSE_CATEGORIES].map((c) => (
          <Button key={c} size="sm" className="rounded-full" variant={category === c ? 'default' : 'outline'} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}
          </Button>
        ))}
      </div>

      {/* Course Cards Grid with Real YouTube Thumbnails & Topic Previews */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => {
          const status = progress[c.id];
          const isPlaying = activeCourse?.id === c.id;
          return (
            <Card key={c.id} className={isPlaying ? 'border-primary ring-2 ring-primary/20' : ''}>
              <CardContent className="flex h-full flex-col gap-3">
                {/* Video Thumbnail Preview with Play Overlay */}
                <button
                  type="button"
                  onClick={() => openCourse(c)}
                  className="group relative aspect-video w-full overflow-hidden rounded-lg border bg-slate-950 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Watch ${c.title} video and study guide`}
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
                    {c.hours}h Â· {c.lessons?.length ?? 3} notes
                  </span>
                  {c.videoAuthor && (
                    <span className="absolute top-2 left-2 rounded bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                      {c.videoAuthor}
                    </span>
                  )}
                </button>

                <div className="flex-1">
                  <p className="font-semibold leading-snug">{c.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{c.provider} Â· {c.level} Â· {c.category}</p>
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
                    <Play className="size-3.5" /> {isPlaying ? 'Watching' : status ? 'Resume Video' : 'Watch & Study'}
                  </Button>
                  {status === 'completed' ? (
                    <Button size="sm" variant="secondary" onClick={() => setCourseProgress(c.id, 'started')}>
                      <CheckCircle2 className="size-3.5" /> Done
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => { setCourseProgress(c.id, 'completed'); toast('Course marked as completed'); }}>
                      Mark complete
                    </Button>
                  )}
                  <AddToListButton item={{ refType: 'course', refId: c.id }} label="Save" />
                </div>
                {status === 'started' && <Badge variant="warning" className="w-fit">In progress</Badge>}
              </CardContent>
            </Card>
          );
        })}
      </div>
      {list.length === 0 && <EmptyState title="No courses found" />}
    </>
  );
}
