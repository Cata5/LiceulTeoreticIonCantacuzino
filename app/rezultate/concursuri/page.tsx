import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getContestResults } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rezultate concursuri",
  description: "Performante obtinute de elevi la concursuri si olimpiade.",
};

export default function RezultateConcursuriPage() {
  const contestResults = getContestResults();

  return (
    <Layout
      title="Rezultate concursuri"
      description="Premii si distinctii obtinute la nivel judetean, regional si national."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "Concursuri" },
      ]}
    >
      <div className="space-y-4">
        {contestResults.map((item) => (
          <Card key={`${item.year}-${item.details}`} className="p-5">
            <p className="text-sm text-muted-foreground">{item.year}</p>
            <h2 className="mt-1 text-xl font-semibold">{item.promoted}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{item.countyAverage}</p>
            <p className="mt-2 text-sm text-muted-foreground">{item.details}</p>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
