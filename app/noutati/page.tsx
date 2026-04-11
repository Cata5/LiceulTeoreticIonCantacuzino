import type { Metadata } from "next";

import Layout from "@/components/Layout";
import NewsListClient from "@/components/shared/NewsListClient";
import { getAllNews, getNewsCategories } from "@/lib/content";

export const metadata: Metadata = {
  title: "Noutăți",
  description: "Noutățile liceului: anunțuri, activități, concursuri și proiecte.",
};

export default function NoutatiPage() {
  const allNews = getAllNews();
  const categories = getNewsCategories();

  return (
    <Layout
      title="Noutăți"
      description="Informații actualizate despre activitatea școlii."
      breadcrumbs={[{ label: "Noutăți" }]}
    >
      <NewsListClient allNews={allNews} categories={categories} />
    </Layout>
  );
}
