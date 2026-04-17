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
        { label: "Noutăți", href: "/noutati" },
        { label: article.title },
      ]}
    >
      <article className="space-y-8">
        <div className="relative aspect-video w-full overflow-hidden rounded-[2rem] border border-slate-200/60 shadow-lg dark:border-white/10 dark:shadow-2xl sm:rounded-[2.5rem]">
          <Image
            src={article.image}
            alt={article.title}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>

        <Card className="rounded-[2rem] border-slate-200/60 bg-white/80 p-8 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-[#051a1e]/60 sm:rounded-[2.5rem] sm:p-12">
          <div className="mb-8 flex flex-wrap items-center gap-4">
            <Badge 
              className="rounded-full bg-sky-100/80 px-4 py-1.5 text-sm font-semibold text-sky-800 hover:bg-sky-200/80 dark:bg-sky-900/40 dark:text-sky-200"
            >
              {article.category}
            </Badge>
            <time className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300">
              {formatRoDate(article.date)}
            </time>
            <Link
              href={article.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="ml-auto text-sm font-semibold text-emerald-600 transition-colors hover:text-emerald-500 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              Sursa articol
            </Link>
          </div>

          <div className="space-y-6 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 pt-6">
            <Button asChild className="rounded-full bg-emerald-600 px-6 py-6 text-base font-semibold text-white transition-all hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400">
              <Link href="/noutati">Înapoi la toate noutățile</Link>
            </Button>
          </div>
        </Card>
      </article>

      <section className="mt-16 sm:mt-24">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Articole similare</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {related.map((item) => (
            <NewsCard key={item.id} article={item} />
          ))}
        </div>
      </section>
    </Layout>
  );
}
