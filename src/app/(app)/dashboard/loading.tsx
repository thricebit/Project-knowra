import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="pb-8" aria-busy="true" aria-label="Loading dashboard">
      {/* Welcome Section */}
      <div className="mb-8 md:mb-12 space-y-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-6 w-96 max-w-full" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-10 md:space-y-12">
          {/* Continue Learning */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-24" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-border/60 bg-surface flex flex-col"
                >
                  <div className="flex justify-between items-start mb-6">
                    <Skeleton className="h-9 w-9 rounded-xl" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-3 w-28 mb-2" />
                  <Skeleton className="h-5 w-3/4 mb-6" />
                  <div className="mt-auto flex items-center justify-between gap-4">
                    <Skeleton className="h-1.5 flex-1 rounded-full" />
                    <Skeleton className="h-4 w-8" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Enrolled Subjects List */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-28" />
            </div>

            <div className="space-y-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 rounded-xl border border-border/40 bg-surface"
                >
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-64 max-w-full" />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex flex-col items-end gap-1">
                      <Skeleton className="h-4 w-10" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                    <Skeleton className="h-5 w-5 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-8">
          {/* Active Learning Card */}
          <section className="rounded-2xl bg-primary/15 border border-primary/20 p-6 space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28 bg-primary/20" />
              <Skeleton className="h-9 w-36 bg-primary/20" />
              <Skeleton className="h-3 w-48 bg-primary/20" />
            </div>
            <Skeleton className="h-9 w-full rounded-lg bg-primary/20" />
          </section>

          {/* Student Stats */}
          <section className="space-y-4">
            <Skeleton className="h-4 w-28" />
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-surface border border-border/50 space-y-3"
                >
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-surface border border-border/50 space-y-3">
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-14" />
              </div>
              <Skeleton className="h-1.5 w-full rounded-full" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
