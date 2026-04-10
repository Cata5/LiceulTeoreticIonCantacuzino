import type { Metadata } from "next";

import Layout from "@/components/Layout";
import NewsListClient from "@/components/shared/NewsListClient";
import { getAllNews, getNewsCategories } from "@/lib/content";

export const metadata: Metadata = {
  title: "Noutati",
  description: "Noutatile liceului: anunturi, activitati, concursuri si proiecte.",
};

export default function NoutatiPage() {
  const allNews = getAllNews();
  const categories = getNewsCategories();

  return (
    <Layout
      title="Noutati"
      description="Informatii actualizate despre activitatea scolii."
      breadcrumbs={[{ label: "Noutati" }]}
    >
      <NewsListClient allNews={allNews} categories={categories} />
    </Layout>
  );
}
