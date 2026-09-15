import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Calendar, Tag } from "lucide-react";

import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getAllProjects, getProjectBySlug } from "@/lib/content";
import { ProjectGallery } from "@/components/projects/ProjectGallery";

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

  const hasProjectLink = Boolean(
    project.link &&
    project.link.trim().length > 0 &&
    project.link.trim() !== "#"
  );

  const hasGallery = Boolean(
    project.hasGallery &&
    Array.isArray(project.gallery) &&
    project.gallery.length > 0
  );

  const quickInfoCard = (
    <Card className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {project.tags.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
          >
            <Tag className="size-3 mr-1 inline" />
            {tag}
          </Badge>
        ))}
        <Badge
          variant="outline"
          className="rounded-full border-border px-3 py-1 text-xs font-semibold text-muted-foreground"
        >
          <Calendar className="size-3 mr-1 inline" />
          {project.period}
        </Badge>
      </div>

      {hasProjectLink && (
        <Button asChild className="w-full rounded-xl gap-2 font-semibold shadow-xs">
          <a href={project.link} target="_blank" rel="noopener noreferrer">
            {project.linkText?.trim() || "Vezi aici (platformă externă)"}
            <ArrowUpRight className="size-4" />
          </a>
        </Button>
      )}

      <Button asChild variant="outline" className="w-full rounded-xl text-xs font-medium">
        <Link href="/proiecte" className="flex items-center justify-center gap-1.5">
          <ArrowLeft className="size-3.5" />
          Înapoi la toate proiectele
        </Link>
      </Button>
    </Card>
  );

  return (
    <Layout
      title={project.title}
      description={project.summary}
      breadcrumbs={[
        { label: "Proiecte", href: "/proiecte" },
        { label: project.title },
      ]}
    >
      {/* 2-COLUMN BALANCED LAYOUT: IMAGE ON LEFT, CONTENT ON RIGHT */}
      <article className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Image & Quick Info (lg:col-span-5) */}
        <div className="space-y-5 lg:col-span-5 lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-card shadow-md">
            <Image
              src={project.image}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-500 hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 40vw"
              priority
            />
          </div>

          {/* Desktop sidebar */}
          <div className="hidden lg:block">
            {quickInfoCard}
          </div>
        </div>

        {/* Right Column: Detailed Narrative Content (lg:col-span-7) */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="rounded-2xl border border-border bg-card p-6 sm:p-8 md:p-10 shadow-sm space-y-6">
            <div className="border-b border-border/70 pb-4">
              <span className="text-xs uppercase tracking-wider font-bold text-primary">
                Proiect Educațional Oficial
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                {project.title}
              </h1>
              <p className="mt-2 text-base font-medium text-muted-foreground">
                {project.summary}
              </p>
            </div>

            <div className="space-y-5 text-base sm:text-lg leading-relaxed text-foreground/90 dark:text-slate-300">
              {project.description.map((paragraph, index) => (
                <p key={index}>{renderParagraphWithLinks(paragraph)}</p>
              ))}
            </div>
          </Card>

          {/* Mobile sidebar (placed below article narrative on phone view) */}
          <div className="block lg:hidden">
            {quickInfoCard}
          </div>
        </div>
      </article>
      {/* PROJECT IMAGE GALLERY (Rendered only if enabled per-project and contains images) */}
      {hasGallery && (
        <ProjectGallery
          images={project.gallery!}
          projectTitle={project.title}
        />
      )}

      {/* RELATED PROJECTS */}
      {related.length > 0 && (
        <section className="mt-16 sm:mt-24">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Alte proiecte de interes
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <Card
                key={item.id}
                className="group flex h-full flex-col justify-between p-6 rounded-2xl border border-border bg-card shadow-xs transition duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-sm"
              >
                <div>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                  <Link
                    href={`/proiecte/${item.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    Vezi detalii
                    <ArrowUpRight className="size-4" />
                  </Link>
                  <span className="text-xs text-muted-foreground">{item.period}</span>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
