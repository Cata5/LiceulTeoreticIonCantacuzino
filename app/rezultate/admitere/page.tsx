import type { Metadata } from "next";
import { Award } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import AdmitereResultsTable from "@/components/results/AdmitereResultsTable";
import { getAdmitereResults, getResultsSpecializari } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rezultate Admitere Liceu",
  description:
    "Rezultatele și mediile de admitere ale elevilor repartizați la Liceul Teoretic „Ion Cantacuzino”.",
};

export default function RezultateAdmiterePage() {
  const admitereResults = getAdmitereResults();
  const specializari = getResultsSpecializari();

  return (
    <Layout
      title="Rezultate Admitere în Învățământul Liceal"
      description="Tabelul oficial cu notele la Evaluarea Națională și mediile de admitere ale elevilor repartizați la clasele a IX-a."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "Admitere" },
      ]}
    >
      {admitereResults.length > 0 ? (
        <AdmitereResultsTable initialData={admitereResults} specializari={specializari} />
      ) : (
        <EmptyState
          icon={Award}
          title="Rezultatele admiterii vor fi publicate"
          description="Mediile de admitere din sesiunile recente vor fi afișate aici după validarea de către comisia județeană de admitere."
        />
      )}
    </Layout>
  );
}
