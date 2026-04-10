import Layout from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectLoading() {
  return (
    <Layout
      title="Se incarca proiectul"
      description="Te rugam asteapta cateva secunde."
      breadcrumbs={[{ label: "Proiecte", href: "/proiecte" }, { label: "Detalii" }]}
    >
      <div className="space-y-4">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-24 w-full" />
      </div>
    </Layout>
  );
}
