import { Skeleton } from "@/components/ui/skeleton";

export default function LearnLoading() {
  return (
    <div
      className="pb-12 space-y-10 md:space-y-14"
      aria-busy="true"
      aria-label="Loading learning space"
    >
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Skeleton className="h-9 w-64 max-w-full" />
          <Skeleton className="h-6 w-96 max-w-full" />
        </div>
        <Skeleton className="h-10 w-full md:w-80 rounded-md" />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-10 md:space-y-14">
          {/* Jump Back In */}
          <section>
            <Skeleton className="h-7 w-36 mb-5" />
            <div className="rounded-2xl border border-border/60 bg-surface p-6 md:p-8 space-y-5">
              <Skeleton className="h-3 w-48" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full max-w-xl" />
              <div className="space-y-2 pt-1">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Skeleton className="h-10 w-44 rounded-md" />
                <Skeleton className="h-10 w-48 rounded-md" />
              </div>
            </div>
          </section>

          {/* Active Courses */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <Skeleton className="h-7 w-36" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border/60 bg-surface p-6 flex flex-col gap-5"
                >
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-5/6" />
                  </div>
                  <div className="space-y-2 mt-auto">
                    <div className="flex justify-between">
                      <Skeleton className="h-3 w-8" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-1.5 w-full rounded-full" />
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-border/40">
                    <Skeleton className="h-3.5 w-20" />
                    <Skeleton className="h-8 w-16 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Available Programs */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <Skeleton className="h-7 w-44" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-border/50 bg-surface space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-2.5 w-20" />
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border/40">
                    <Skeleton className="h-3 w-28" />
                    <Skeleton className="h-8 w-20 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-8">
          {/* Activity Overview */}
          <section className="bg-surface rounded-2xl border border-border/60 p-6 shadow-sm space-y-6">
            <Skeleton className="h-6 w-40" />
            <div className="space-y-6">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                  <Skeleton className="h-12 w-12 rounded-full" />
                </div>
              ))}
            </div>
            <div className="pt-6 border-t border-border/40 space-y-4">
              <Skeleton className="h-3.5 w-24" />
              <div className="flex items-end justify-between h-20 gap-2">
                {[30, 55, 25, 70, 45, 20, 40].map((height, idx) => (
                  <Skeleton
                    key={idx}
                    className="flex-1 rounded-sm"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="bg-surface rounded-2xl border border-border/60 p-6 shadow-sm space-y-4">
            <Skeleton className="h-5 w-32" />
            <div className="space-y-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-border/40 space-y-2"
                >
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-2.5 w-20" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
