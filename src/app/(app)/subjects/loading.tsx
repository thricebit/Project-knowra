import { Skeleton } from "@/components/ui/skeleton";

export default function SubjectsLoading() {
  return (
    <div className="pb-12 space-y-10" aria-busy="true" aria-label="Loading subjects catalog">
      {/* Page Header */}
      <header className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-9 w-56 max-w-full" />
          <Skeleton className="h-6 w-[32rem] max-w-full" />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Skeleton className="h-10 flex-1 max-w-md rounded-md" />
          <div className="flex gap-2 overflow-hidden">
            {[64, 88, 76, 92, 80].map((width, idx) => (
              <Skeleton
                key={idx}
                className="h-6 rounded-full shrink-0"
                style={{ width }}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className="rounded-xl border border-border/60 bg-surface p-6 flex flex-col gap-5 h-full"
          >
            <div className="flex justify-between items-start">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>

            <div className="flex items-center gap-4 mt-auto pt-2">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3.5 w-20" />
            </div>

            <div className="pt-4 border-t border-border/40">
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
