import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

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
    dateModified: article.date,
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
      <article className="space-y-8">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border shadow-xl  dark:border-border dark:shadow-2xl sm:rounded-xl">
          <Image
            src={article.image}
            alt={article.title}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>

        <Card className="rounded-xl border-border bg-white p-8 shadow-sm  dark:border-border dark:bg-[#051a1e]/60 sm:rounded-xl sm:p-12">
          <div className="mb-8 flex flex-wrap items-center gap-4">
            <Badge 
              className="rounded-full bg-green-100/80 px-4 py-1.5 text-sm font-semibold text-green-900 hover:bg-green-200/80 dark:bg-green-950/40 dark:text-green-200"
            >
              {article.category}
            </Badge>
            <time className="rounded-full border border-border px-4 py-1.5 text-sm font-semibold text-muted-foreground dark:border-border">
              {formatRoDate(article.date)}
            </time>
            {article.sourceUrl && article.sourceUrl !== "#" && (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-green-800 transition-colors hover:text-green-700 hover:underline dark:text-green-600 dark:hover:text-green-500"
              >
                Sursă / Link extern
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="space-y-6 text-lg leading-relaxed text-foreground/90 dark:text-slate-300">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 pt-6">
            <Button asChild className="rounded-full bg-green-800 px-6 py-6 text-base font-semibold text-white transition-all hover:bg-green-900 dark:bg-green-700 dark:hover:bg-green-600">
              <Link href="/noutati">Înapoi la toate noutățile</Link>
            </Button>
          </div>
        </Card>
      </article>

      <section className="mt-16 sm:mt-24">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Articole similare</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {related.map((item) => (
            <NewsCard key={item.id} article={item} />
          ))}
        </div>
      </section>
    </Layout>
  );
}
