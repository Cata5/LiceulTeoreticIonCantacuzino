import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ModularPageRenderer from "@/components/templates/blocks/ModularPageRenderer";
import StandardPageLayout from "@/components/templates/StandardPageLayout";
import { getAllCustomPages, getCustomPageBySlug } from "@/lib/content";

type CustomPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const pages = getAllCustomPages();
  if (pages.length === 0) {
    return [{ slug: "_empty" }];
  }
  return pages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: CustomPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getCustomPageBySlug(slug);

  if (!page) {
    return {
      title: "Pagină negăsită",
    };
  }

  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: `/pagini/${page.slug}`,
    },
    openGraph: {
      title: page.title,
      description: page.description,
      ...(page.heroImage ? { images: [page.heroImage] } : {}),
    },
  };
}

export default async function CustomModularPage({ params }: CustomPageProps) {
  const { slug } = await params;
  const page = getCustomPageBySlug(slug);

  if (!page) {
    notFound();
  }

  return (
    <StandardPageLayout
      title={page.title}
      description={page.description}
      badge={page.badge}
      heroType={page.heroType}
      heroImage={page.heroImage}
      breadcrumbs={[{ label: page.title }]}
    >
      <ModularPageRenderer blocks={page.blocks} />
    </StandardPageLayout>
  );
}
