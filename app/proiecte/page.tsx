import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FlaskConical, Puzzle, ScrollText } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getAllProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Proiecte",
  description: "Proiectele educaționale locale, naționale și internaționale ale liceului.",
};

const activityAreas = [
  {
    title: "SmartLab",
    description: "Laborator inteligent pentru educație digitală, robotică și științe aplicate.",
    href: "/smartlab",
    icon: FlaskConical,
  },
  {
    title: "Activități extrașcolare",
    description: "Olimpiade, concursuri, voluntariat și proiecte educaționale.",
    href: "/extrascolare",
    icon: Puzzle,
  },
  {
    title: "Revista liceului",
    description: "Platforma editorială a elevilor: articole, interviuri și proiecte creative.",
    href: "/revista",
    icon: ScrollText,
  },
];

export default function ProiectePage() {
  const projects = getAllProjects();

  return (
    <Layout
      title="Proiecte și activități"
      description="Prezentarea proiectelor și activităților educaționale ale liceului."
      breadcrumbs={[{ label: "Proiecte" }]}
    >
      {projects.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} className="group flex h-full flex-col p-6 transition-colors hover:border-primary">
              <h2 className="text-xl font-semibold tracking-tight">{project.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {project.summary}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                <Link
                  href={`/proiecte/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark"
                >
                  Vezi proiectul
                  <ArrowRight className="size-4" />
                </Link>
                {project.link && project.link.trim() !== "" && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                  >
                    {project.linkText?.trim() || "Vezi aici"}
                    <ArrowUpRight className="size-3.5" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <>
          <EmptyState
            icon={Puzzle}
            title="Pagina proiectelor este în pregătire"
            description="Prezentările oficiale ale proiectelor liceului vor fi publicate aici. Până atunci, puteți explora activitățile curente ale școlii."
          />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {activityAreas.map((area) => {
          const Icon = area.icon;

          return (
            <Card
              key={area.href}
              className="group flex h-full flex-col p-6 transition-colors hover:border-primary"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-lg bg-green-100 text-green-900">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-semibold tracking-tight">{area.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {area.description}
              </p>
              <Link
                href={area.href}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark"
              >
                Vezi pagina
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </Card>
          );
        })}
      </div>
        </>
      )}
    </Layout>
  );
}
