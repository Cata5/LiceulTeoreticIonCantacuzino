import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClipboardCheck } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import BacResultsTable from "@/components/results/BacResultsTable";
import AdmitereResultsTable from "@/components/results/AdmitereResultsTable";
import {
  getCustomResultSections,
  getCustomResultSectionBySlug,
  getResultsSpecializari,
} from "@/lib/content";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const sections = getCustomResultSections();
  return sections.map((sec) => ({
    slug: sec.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const section = getCustomResultSectionBySlug(slug);

  if (!section) {
    return {
      title: "Rezultate",
    };
  }

  return {
    title: `${section.title} | Liceul Teoretic Ion Cantacuzino`,
    description:
      section.description ||
      `Rezultatele oficiale ale elevilor la ${section.title}.`,
  };
}

export default async function CustomRezultatePage({ params }: Props) {
  const { slug } = await params;
  const section = getCustomResultSectionBySlug(slug);

  if (!section) {
    notFound();
  }

  const specializari = getResultsSpecializari();
  const entries = section.entries || [];

  return (
    <Layout
      title={section.title}
      description={
        section.description ||
        `Tabelul oficial cu notele și mediile obținute de candidați la ${section.title}.`
      }
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: section.title },
      ]}
    >
      {entries.length > 0 ? (
        section.type === "admitere" ? (
          <AdmitereResultsTable
            initialData={entries}
            specializari={specializari}
          />
        ) : (
          <BacResultsTable
            initialData={entries}
            specializari={specializari}
          />
        )
      ) : (
        <EmptyState
          icon={ClipboardCheck}
          title={`Rezultatele pentru ${section.title} vor fi publicate curând`}
          description="Notele și mediile vor fi afișate aici imediat după validarea și centralizarea acestora de către comisie."
        />
      )}
    </Layout>
  );
}
