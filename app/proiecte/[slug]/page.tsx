import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllProjects, getProjectBySlug } from "@/lib/content";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Proiect indisponibil",
    };
  }

  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProiectDetaliuPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const related = getAllProjects()
    .filter((item) => item.slug !== project.slug)
    .slice(0, 3);

  return (
    <Layout
      title={project.title}
      description={project.summary}
      breadcrumbs={[
        { label: "Proiecte", href: "/proiecte" },
        { label: project.title },
      ]}
    >
      <article className="space-y-8">
        <div className="relative aspect-video w-full overflow-hidden rounded-[2rem] border border-slate-200/60 shadow-lg dark:border-white/10 dark:shadow-2xl sm:rounded-[2.5rem]">
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>

        <Card className="rounded-[2rem] border-slate-200/60 bg-white/80 p-8 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-[#051a1e]/60 sm:rounded-[2.5rem] sm:p-12">
          <div className="mb-8 flex flex-wrap items-center gap-3">
            {project.tags.map((tag) => (
              <Badge 
                key={tag} 
                variant="secondary"
                className="rounded-full bg-sky-100/80 px-4 py-1.5 text-sm font-semibold text-sky-800 hover:bg-sky-200/80 dark:bg-sky-900/40 dark:text-sky-200"
              >
                {tag}
              </Badge>
            ))}
            <Badge 
              variant="outline" 
              className="rounded-full border-slate-300 px-4 py-1.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
            >
              {project.period}
            </Badge>
          </div>
          
          <div className="space-y-6 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            {project.description.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 pt-6">
            <Button asChild className="rounded-full bg-emerald-600 px-6 py-6 text-base font-semibold text-white transition-all hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400">
              <Link href="/proiecte">Înapoi la toate proiectele</Link>
            </Button>
          </div>
        </Card>
      </article>

      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Alte Proiecte</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <Card
                key={item.id}
                className="group relative h-full overflow-hidden border-slate-200 bg-white/80 p-0 shadow-lg backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-500/30 hover:shadow-emerald-500/20 dark:border-white/20 dark:bg-[#051a1e]/80 dark:shadow-[0_14px_30px_rgba(0,0,0,0.28)] dark:hover:border-emerald-400/35 dark:hover:shadow-[0_22px_36px_rgba(16,185,129,0.2)]"
              >
                <div className="relative h-52 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent dark:from-[#031014] dark:via-[#031014]/35" />
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <Badge
                      variant="secondary"
                      className="bg-black/40 text-emerald-300 backdrop-blur-md dark:bg-black/35 dark:text-cyan-200"
                    >
                      {item.period}
                    </Badge>
                    <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur-md dark:bg-black/35 dark:text-slate-100">
                      {item.tags.length} etichete
                    </span>
                  </div>
                </div>

                <CardHeader className="p-5 pb-2">
                  <CardTitle className="line-clamp-2 text-2xl tracking-tight text-slate-900 dark:text-white">
                    {item.title}
                  </CardTitle>
                </CardHeader>

                <CardContent className="px-5 pb-3">
                  <p className="line-clamp-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.summary}
                  </p>
                </CardContent>

                <CardFooter className="mt-auto border-t border-slate-100 px-5 pb-5 pt-4 dark:border-white/10">
                  <Link
                    href={`/proiecte/${item.slug}`}
                    className="relative inline-flex items-center gap-2 text-base font-semibold text-emerald-600 transition-colors after:absolute after:-bottom-1 after:left-1/2 after:h-px after:w-0 after:bg-emerald-600 after:transition-all after:duration-300 hover:text-emerald-500 group-hover:after:left-0 group-hover:after:w-full dark:text-emerald-300 dark:after:bg-emerald-300 dark:hover:text-emerald-200"
                  >
                    Vezi proiectul
                    <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
