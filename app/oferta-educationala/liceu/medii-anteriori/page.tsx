import type { Metadata } from "next";
import { Award } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import AdmitereSpecializari from "@/components/results/AdmitereSpecializari";
import { getAllAdmitereResults, getResultsSpecializari } from "@/lib/content";

export const metadata: Metadata = {
  title: "Medii de Admitere – Ani Anteriori",
  description:
    "Evoluția mediilor de admitere pe specializări de-a lungul anilor, la Liceul Teoretic „Ion Cantacuzino”.",
};

export default function MediiAdmitereAnterioriPage() {
  const admitereResults = getAllAdmitereResults();
  const specializari = getResultsSpecializari();

  return (
    <Layout
      title="Medii de admitere – ani anteriori"
      description="Media ultimului elev admis și numărul de elevi admiși pe fiecare specializare, precum și evoluția acestora de-a lungul anilor."
      breadcrumbs={[
        { label: "Oferta educațională", href: "/oferta-educationala" },
        { label: "Liceu", href: "/oferta-educationala/liceu" },
        { label: "Medii ani anteriori" },
      ]}
    >
      {admitereResults.length > 0 ? (
        <AdmitereSpecializari initialData={admitereResults} specializari={specializari} />
      ) : (
        <EmptyState
          icon={Award}
          title="Nu există medii publicate"
          description="Mediile de admitere pe specializări vor apărea aici după ce rezultatele vor fi publicate."
        />
      )}
    </Layout>
  );
}
