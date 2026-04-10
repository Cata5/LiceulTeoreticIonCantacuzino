import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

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
  return getAllNews().map((article) => ({ slug: article.slug }));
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

  return (
    <Layout
      title={article.title}
      description={article.excerpt}
      breadcrumbs={[
        { label: "Noutati", href: "/noutati" },
        { label: article.title },
      ]}
    >
      <article className="space-y-6">
        <div className="relative h-[360px] overflow-hidden rounded-3xl border border-white/20">
          <Image
            src={article.image}
            alt={article.title}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge>{article.category}</Badge>
          <time className="text-sm text-muted-foreground">{formatRoDate(article.date)}</time>
          <Link
            href={article.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-300"
          >
            Sursa articol
          </Link>
        </div>

        <Card className="p-6">
          <div className="space-y-4 text-sm text-muted-foreground sm:text-base">
            {article.content.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Card>

        <div className="pt-2">
          <Button asChild variant="secondary">
            <Link href="/noutati">Inapoi la toate noutatile</Link>
          </Button>
        </div>
      </article>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Articole similare</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {related.map((item) => (
            <NewsCard key={item.id} article={item} />
          ))}
        </div>
      </section>
    </Layout>
  );
}
