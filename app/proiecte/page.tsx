import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <Card
            key={project.id}
            className="group relative h-full overflow-hidden border-slate-200 bg-white/80 p-0 shadow-lg backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-500/30 hover:shadow-emerald-500/20 dark:border-white/20 dark:bg-[#051a1e]/80 dark:shadow-[0_14px_30px_rgba(0,0,0,0.28)] dark:hover:border-emerald-400/35 dark:hover:shadow-[0_22px_36px_rgba(16,185,129,0.2)]"
          >
            <div className="relative h-52 overflow-hidden">
              <Image
                src={project.image}
                alt={project.title}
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
                  {project.period}
                </Badge>
                <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur-md dark:bg-black/35 dark:text-slate-100">
                  {project.tags.length} etichete
                </span>
              </div>
            </div>

            <CardHeader className="p-5 pb-2">
              <CardTitle className="line-clamp-2 text-2xl tracking-tight text-slate-900 dark:text-white">
                {project.title}
              </CardTitle>
            </CardHeader>

            <CardContent className="px-5 pb-3">
              <p className="line-clamp-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {project.summary}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>

            <CardFooter className="mt-auto border-t border-slate-100 px-5 pb-5 pt-4 dark:border-white/10">
              <Link
                href={`/proiecte/${project.slug}`}
                className="relative inline-flex items-center gap-2 text-base font-semibold text-emerald-600 transition-colors after:absolute after:-bottom-1 after:left-1/2 after:h-px after:w-0 after:bg-emerald-600 after:transition-all after:duration-300 hover:text-emerald-500 group-hover:after:left-0 group-hover:after:w-full dark:text-emerald-300 dark:after:bg-emerald-300 dark:hover:text-emerald-200"
              >
                Vezi proiectul
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
