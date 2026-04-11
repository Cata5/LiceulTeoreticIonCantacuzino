import Layout from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";

export default function NoutateLoading() {
  return (
    <Layout
      title="Se încarcă articolul"
      description="Pregătim conținutul articolului selectat."
      breadcrumbs={[{ label: "Noutăți", href: "/noutati" }, { label: "Articol" }]}
    >
      <div className="space-y-4">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-24 w-full" />
      </div>
    </Layout>
  );
}
