import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Calendar, Tag } from "lucide-react";

import Layout from "@/components/Layout";
import NewsCard from "@/components/NewsCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRoDate } from "@/lib/date";
import { getAllNews, getNewsBySlug } from "@/lib/content";

type NewsDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const news = getAllNews();
  if (news.length === 0) {
    return [{ slug: "_empty" }];
  }
  return news.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: NewsDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getNewsBySlug(slug);

  if (!article) {
    return {
      title: "Articol indisponibil",
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `/noutati/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      images: [article.image],
    },
  };
}

export default async function NoutateDetaliuPage({ params }: NewsDetailPageProps) {
  const { slug } = await params;
  const article = getNewsBySlug(slug);

  if (!article) {
    notFound();
  }

  const related = getAllNews()
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);

  const newsArticleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    image: article.image.startsWith("http")
      ? article.image
      : `https://liceulteoreticioncantacuzino.ro${article.image}`,
    author: {
      "@type": "EducationalOrganization",
      name: "Liceul Teoretic Ion Cantacuzino",
      url: "https://liceulteoreticioncantacuzino.ro",
    },
    publisher: {
      "@type": "EducationalOrganization",
      name: "Liceul Teoretic Ion Cantacuzino",
      url: "https://liceulteoreticioncantacuzino.ro",
      logo: {
        "@type": "ImageObject",
        url: "https://liceulteoreticioncantacuzino.ro/logo/logo_big.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://liceulteoreticioncantacuzino.ro/noutati/${article.slug}`,
    },
  };

  const hasExternalLink = Boolean(
    article.sourceUrl &&
    article.sourceUrl.trim().length > 0 &&
    article.sourceUrl.trim() !== "#"
  );

  const metaSidebar = (
    <Card className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="secondary"
          className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
        >
          <Tag className="size-3 mr-1 inline" />
          {article.category}
        </Badge>
        <Badge
          variant="outline"
          className="rounded-full border-border px-3 py-1 text-xs font-semibold text-muted-foreground"
        >
          <Calendar className="size-3 mr-1 inline" />
          {formatRoDate(article.date)}
        </Badge>
      </div>

      {hasExternalLink && (
        <Button asChild className="w-full rounded-xl gap-2 font-semibold shadow-xs">
          <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">
            Sursă / Link extern
            <ArrowUpRight className="size-4" />
          </a>
        </Button>
      )}

      <Button asChild variant="outline" className="w-full rounded-xl text-xs font-medium">
        <Link href="/noutati" className="flex items-center justify-center gap-1.5">
          <ArrowLeft className="size-3.5" />
          Înapoi la toate noutățile
        </Link>
      </Button>
    </Card>
  );

  return (
    <Layout
      title={article.title}
      description={article.excerpt}
      breadcrumbs={[
        { label: "Noutăți", href: "/noutati" },
        { label: article.title },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(newsArticleJsonLd) }}
      />

      {/* 2-COLUMN BALANCED LAYOUT: IMAGE ON LEFT, CONTENT ON RIGHT */}
      <article className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Image & Article Metadata (lg:col-span-5) */}
        <div className="space-y-5 lg:col-span-5 lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-card shadow-md">
            <Image
              src={article.image}
              alt={article.title}
              fill
              className="object-cover transition-transform duration-500 hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 40vw"
              priority
            />
          </div>

          {/* Desktop metadata sidebar */}
          <div className="hidden lg:block">
            {metaSidebar}
          </div>
        </div>

        {/* Right Column: Full Article Text (lg:col-span-7) */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="rounded-2xl border border-border bg-card p-6 sm:p-8 md:p-10 shadow-sm space-y-6">
            <div className="border-b border-border/70 pb-4">
              <span className="text-xs uppercase tracking-wider font-bold text-primary">
                Comunicat Oficial
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-tight">
                {article.title}
              </h1>
              <p className="mt-2 text-base font-medium text-muted-foreground">
                {article.excerpt}
              </p>
            </div>

            <div className="space-y-5 text-base sm:text-lg leading-relaxed text-foreground/90 dark:text-slate-300">
              {article.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </Card>

          {/* Mobile metadata sidebar (placed below Comunicat Oficial on phone view) */}
          <div className="block lg:hidden">
            {metaSidebar}
          </div>
        </div>
      </article>

      {/* RELATED NEWS */}
      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Alte noutăți recente
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <NewsCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
