import { Skeleton } from "@/components/ui/skeleton";

export default function SubjectDetailLoading() {
  return (
    <div
      className="pb-12 max-w-5xl mx-auto space-y-8"
      aria-busy="true"
      aria-label="Loading subject details"
    >
      {/* Back navigation */}
      <div>
        <Skeleton className="h-8 w-36 rounded-md" />
      </div>

      {/* Subject Header */}
      <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-start">
        <Skeleton className="h-20 w-20 md:h-28 md:w-28 rounded-2xl shrink-0" />
        <div className="flex-1 space-y-4 w-full">
          <div className="space-y-2">
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-10 w-3/4 max-w-lg" />
            <Skeleton className="h-5 w-full max-w-2xl" />
            <Skeleton className="h-5 w-4/5 max-w-xl" />
          </div>

          <div className="flex flex-wrap items-center gap-4 md:gap-6 pt-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 pt-6">
        {/* Curriculum Column */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>

          <div className="space-y-4">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border/60 bg-surface p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <Skeleton className="h-8 w-8 rounded-lg shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-5 w-2/3" />
                      <Skeleton className="h-3.5 w-full max-w-md" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-5 rounded" />
                </div>
                {idx === 0 && (
                  <div className="pt-3 border-t border-border/40 space-y-2">
                    {[0, 1, 2].map((row) => (
                      <Skeleton key={row} className="h-10 w-full rounded-lg" />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Overview Sidebar */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border/60 bg-surface shadow-sm overflow-hidden">
            <div className="p-6 space-y-4">
              <Skeleton className="h-6 w-36" />
              <div className="space-y-3.5">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="flex items-center justify-between pb-3 border-b border-border/40 last:border-b-0 last:pb-0"
                  >
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 bg-surface-muted/50 border-t border-border/40 space-y-3">
              <Skeleton className="h-11 w-full rounded-md" />
              <Skeleton className="h-3 w-5/6 mx-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
