import type { Metadata } from "next";
import { Trophy } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getContestResults } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rezultate concursuri",
  description: "Performanțe obținute de elevi la concursuri și olimpiade.",
};

export default function RezultateConcursuriPage() {
  const contestResults = getContestResults();

  return (
    <Layout
      title="Rezultate concursuri"
      description="Premii și distincții obținute la nivel județean, regional și național."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "Concursuri" },
      ]}
    >
      {contestResults.length > 0 ? (
        <div className="space-y-4">
          {contestResults.map((item) => (
            <Card
              key={`${item.year}-${item.details}`}
              className="relative overflow-hidden p-6 transition duration-300 hover:-translate-y-0.5 hover:border-green-700/40 hover:shadow-green-700/10"
            >
              <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-green-700/70 to-transparent" />
              <span className="inline-flex rounded-full border border-green-700/30 bg-green-700/10 px-3 py-1 text-xs font-semibold text-green-900 dark:text-green-500">
                {item.year}
              </span>
              <h2 className="mt-4 text-xl font-bold tracking-tight text-foreground">{item.promoted}</h2>
              <p className="mt-1 text-sm font-semibold text-green-900 dark:text-green-600">
                {item.countyAverage}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.details}</p>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Trophy}
          title="Rezultatele concursurilor vor fi publicate"
          description="Premiile și distincțiile obținute de elevi la concursuri și olimpiade vor fi afișate aici după validarea de către conducerea unității."
        />
      )}
    </Layout>
  );
}
