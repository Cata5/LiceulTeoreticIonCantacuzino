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
  const projects = getAllProjects();
  if (projects.length === 0) {
    return [{ slug: "_empty" }];
  }
  return projects.map((project) => ({ slug: project.slug }));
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

function renderParagraphWithLinks(text: string) {
  const markdownLinkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  const parts: (string | React.ReactNode)[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = markdownLinkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    const [, label, url] = match;
    parts.push(
      <a
        key={`${match.index}-${url}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-primary underline underline-offset-4 hover:text-primary-dark inline-flex items-center gap-0.5"
      >
        {label}
        <ArrowUpRight className="size-3.5 inline" />
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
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
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border shadow-xl  dark:border-border dark:shadow-2xl sm:rounded-xl">
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>

        <Card className="rounded-xl border-border bg-white p-8 shadow-sm  dark:border-border dark:bg-[#051a1e]/60 sm:rounded-xl sm:p-12">
          <div className="mb-8 flex flex-wrap items-center gap-3">
            {project.tags.map((tag) => (
              <Badge 
                key={tag} 
                variant="secondary"
                className="rounded-full bg-green-100/80 px-4 py-1.5 text-sm font-semibold text-green-900 hover:bg-green-200/80 dark:bg-green-950/40 dark:text-green-200"
              >
                {tag}
              </Badge>
            ))}
            <Badge 
              variant="outline" 
              className="rounded-full border-border px-4 py-1.5 text-sm font-semibold text-muted-foreground dark:border-border"
            >
              {project.period}
            </Badge>
          </div>
          
          <div className="space-y-6 text-lg leading-relaxed text-foreground/90 dark:text-slate-300">
            {project.description.map((paragraph, index) => (
              <p key={index}>{renderParagraphWithLinks(paragraph)}</p>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4 pt-6 border-t border-border/70">
            <Button asChild className="rounded-full bg-green-800 px-6 py-6 text-base font-semibold text-white transition-all hover:bg-green-900 dark:bg-green-700 dark:hover:bg-green-600">
              <Link href="/proiecte">Înapoi la toate proiectele</Link>
            </Button>
            {project.link && project.link.trim() !== "" && (
              <Button asChild variant="outline" className="rounded-full px-6 py-6 text-base font-semibold gap-2 border-primary/40 hover:border-primary">
                <a href={project.link} target="_blank" rel="noopener noreferrer">
                  {project.linkText?.trim() || "Vezi aici (platformă externă)"}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </Button>
            )}
          </div>
        </Card>
      </article>

      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Alte proiecte</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <Card
                key={item.id}
                className="group relative flex h-full flex-col overflow-hidden border-border bg-white p-0 shadow-xl   transition duration-300 hover:-translate-y-1 hover:border-green-700/40 hover:shadow-green-700/15 dark:border-border dark:bg-[#051a1e]/80 dark:shadow-[0_14px_30px_rgba(0,0,0,0.28)] dark:hover:border-green-600/40 dark:hover:shadow-[0_22px_36px_rgba(16,185,129,0.18)]"
              >
                <div className="relative h-52 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent dark:from-[#031014] dark:via-[#031014]/35" />
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <Badge
                      variant="secondary"
                      className="bg-black/40 text-green-500  dark:bg-black/35 dark:text-green-200"
                    >
                      {item.period}
                    </Badge>
                    <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white  dark:bg-black/35 dark:text-slate-100">
                      {item.tags.length} etichete
                    </span>
                  </div>
                </div>

                <CardHeader className="p-5 pb-2">
                  <CardTitle className="line-clamp-2 text-2xl tracking-tight text-foreground">
                    {item.title}
                  </CardTitle>
                </CardHeader>

                <CardContent className="px-5 pb-3">
                  <p className="line-clamp-3 text-base leading-relaxed text-muted-foreground">
                    {item.summary}
                  </p>
                </CardContent>

                <CardFooter className="mt-auto border-t border-border px-5 pb-5 pt-4">
                  <Link
                    href={`/proiecte/${item.slug}`}
                    className="relative inline-flex items-center gap-2 text-base font-semibold text-green-800 transition-colors after:absolute after:-bottom-1 after:left-1/2 after:h-px after:w-0 after:bg-green-800 after:transition-all after:duration-300 hover:text-green-700 group-hover:after:left-0 group-hover:after:w-full dark:text-green-500 dark:after:bg-green-500 dark:hover:text-green-200"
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
