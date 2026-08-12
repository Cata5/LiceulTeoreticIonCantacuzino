import type { Metadata } from "next";
import { BookOpen } from "lucide-react";

import EmptyState from "@/components/EmptyState";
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
      description="Ediții digitale ale revistei școlii, cu articole și materiale create de elevi."
      breadcrumbs={[{ label: "Revista" }]}
    >
      {magazineIssues.length > 0 ? (
        <RevistaClient magazineIssues={magazineIssues} />
      ) : (
        <EmptyState
          icon={BookOpen}
          title="Revista în pregătire"
          description="Edițiile digitale ale revistei școlii vor fi publicate aici de către Clubul Media al liceului."
        />
      )}
    </Layout>
  );
}
