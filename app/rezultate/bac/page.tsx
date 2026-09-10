import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import BacResultsTable from "@/components/results/BacResultsTable";
import { getBacResults, getResultsSpecializari } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rezultate BAC",
  description:
    "Rezultatele obținute de elevii Liceului Teoretic „Ion Cantacuzino” la Examenul Național de Bacalaureat.",
};

export default function RezultateBacPage() {
  const bacResults = getBacResults();
  const specializari = getResultsSpecializari();

  return (
    <Layout
      title="Rezultate Examenul de Bacalaureat"
      description="Tabelul oficial cu notele și mediile obținute de candidați la probele scrise ale Examenului de Bacalaureat."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "Bacalaureat" },
      ]}
    >
      {bacResults.length > 0 ? (
        <BacResultsTable initialData={bacResults} specializari={specializari} />
      ) : (
        <EmptyState
          icon={GraduationCap}
          title="Rezultatele BAC vor fi publicate"
          description="Rezultatele oficiale ale elevilor la examenul de bacalaureat vor fi afișate aici după validarea de către comisia de examen."
        />
      )}
    </Layout>
  );
}
