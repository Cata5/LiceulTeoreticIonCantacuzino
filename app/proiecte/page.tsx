import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getAllProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Proiecte",
  description: "Proiectele educaționale locale, naționale și internaționale ale liceului.",
};

export default function ProiectePage() {
  const projects = getAllProjects();

  return (
    <Layout
      title="Proiecte"
      description="În fiecare an desfășurăm activități extrașcolare și proiecte care dezvoltă competențe reale."
      breadcrumbs={[{ label: "Proiecte" }]}
    >
      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((project) => (
          <Card key={project.id} className="overflow-hidden p-0">
            <div className="relative h-52">
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
            <div className="p-5">
              <h2 className="text-xl font-semibold">{project.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{project.summary}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
              <Link
                href={`/proiecte/${project.slug}`}
                className="mt-4 inline-block text-sm font-semibold text-emerald-700 dark:text-emerald-300"
              >
                Vezi proiect
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
