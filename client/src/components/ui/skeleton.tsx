import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('skeleton-shimmer rounded-md', className)} {...props} />;
}

/** Layout-matched shimmer skeleton for verified job & internship listing cards */
function JobCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-5" aria-hidden="true">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
      <div className="flex items-center justify-between border-t pt-3">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
    </div>
  );
}

/** Layout-matched shimmer skeleton for student profile & command headers */
function ProfileHeaderSkeleton() {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-6" aria-hidden="true">
      <Skeleton className="size-16 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-3.5 w-72 max-w-full" />
      </div>
      <Skeleton className="h-9 w-28 rounded-full" />
    </div>
  );
}

export { Skeleton, JobCardSkeleton, ProfileHeaderSkeleton };
