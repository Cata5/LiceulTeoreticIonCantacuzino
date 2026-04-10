import Layout from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";

export default function NoutatiLoading() {
  return (
    <Layout
      title="Se incarca noutatile"
      description="Te rugam sa astepti cateva momente."
      breadcrumbs={[{ label: "Noutati" }]}
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-3 rounded-3xl border border-white/20 p-4">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    </Layout>
  );
}
