export default function OpportunityCardSkeleton() {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-5 max-w-[75%] rounded bg-slate-200 animate-pulse" />
            <div className="h-4 max-w-[50%] rounded bg-slate-100 animate-pulse" />
          </div>
          <div className="h-6 w-20 shrink-0 rounded-full bg-slate-200 animate-pulse" />
        </div>
        <div className="h-4 rounded bg-slate-100 animate-pulse" />
        <div className="h-4 max-w-[85%] rounded bg-slate-100 animate-pulse" />
        <div className="flex gap-2 pt-1">
          <div className="h-4 w-24 rounded bg-slate-100 animate-pulse" />
          <div className="h-4 w-16 rounded bg-slate-100 animate-pulse" />
        </div>
      </div>
    </article>
  );
}
