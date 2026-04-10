import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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

  return (
    <Layout
      title={project.title}
      description={project.summary}
      breadcrumbs={[
        { label: "Proiecte", href: "/proiecte" },
        { label: project.title },
      ]}
    >
      <div className="space-y-5">
        <div className="relative h-[340px] overflow-hidden rounded-3xl border border-white/20">
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover"
            sizes="100vw"
          />
        </div>
        <Card className="p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {project.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
            <Badge variant="outline">{project.period}</Badge>
          </div>
          <div className="space-y-3 text-sm text-muted-foreground sm:text-base">
            {project.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Card>
      </div>
    </Layout>
  );
}
