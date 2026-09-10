import type { Metadata } from "next";

import Layout from "@/components/Layout";
import DocumenteClient from "@/components/shared/DocumenteClient";
import { getDocuments, getDocumentCategories } from "@/lib/content";

export const metadata: Metadata = {
  title: "Documente",
  description: "Regulamente, formulare, examene și materiale administrative utile.",
};

export default function DocumentePage() {
  const documents = getDocuments();
  const categories = getDocumentCategories();

  return (
    <Layout
      title="Documente"
      description="Regulamente, formulare, calendare de examene și activități școlare."
      breadcrumbs={[{ label: "Documente" }]}
    >
      <DocumenteClient documents={documents} categories={categories} />
    </Layout>
  );
}
