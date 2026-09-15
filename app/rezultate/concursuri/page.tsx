import type { Metadata } from "next";
import { Trophy } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import { ContestResultsClient } from "@/components/results/ContestResultsClient";
import { getContestResults } from "@/lib/content";

export const metadata: Metadata = {
  title: "Olimpiade & Concursuri Școlare",
  description: "Performanțe, premii și distincții obținute de elevii Liceului Teoretic „Ion Cantacuzino” la concursuri și olimpiade școlare.",
};

export default function RezultateConcursuriPage() {
  const contestResults = getContestResults();

  return (
    <Layout
      title="Olimpiade & Concursuri"
      description="Premii și distincții obținute de elevii noștri la nivel județean, regional și național."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "Olimpiade & Concursuri" },
      ]}
    >
      {contestResults.length > 0 ? (
        <ContestResultsClient initialResults={contestResults} />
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
