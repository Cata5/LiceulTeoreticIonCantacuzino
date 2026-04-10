import SectionWrapper from "@/components/SectionWrapper";
import { Skeleton } from "@/components/ui/skeleton";

export default function GlobalLoading() {
  return (
    <SectionWrapper>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-3 rounded-3xl border border-white/20 p-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}
