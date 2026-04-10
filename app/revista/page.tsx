import type { Metadata } from "next";

import Layout from "@/components/Layout";
import RevistaClient from "@/components/shared/RevistaClient";
import { getMagazineIssues } from "@/lib/content";

export const metadata: Metadata = {
  title: "Revista",
  description: "Revista liceului in format digital cu vizualizare PDF integrata.",
};

export default function RevistaPage() {
  const magazineIssues = getMagazineIssues();

  return (
    <Layout
      title="Revista liceului"
      description="Editii digitale ale revistei scolii, cu articole si materiale create de elevi."
      breadcrumbs={[{ label: "Revista" }]}
    >
      <RevistaClient magazineIssues={magazineIssues} />
    </Layout>
  );
}
