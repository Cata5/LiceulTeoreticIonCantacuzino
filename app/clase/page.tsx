import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, DoorOpen, Users } from "lucide-react";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getAllClasses } from "@/lib/content";

export const metadata: Metadata = {
  title: "Clase",
  description: "Clasele liceului: diriginți, specializări și săli.",
};

export default function ClasePage() {
  const classes = getAllClasses();

  return (
    <Layout
      title="Clase"
      description="Diriginți, săli și specializări pentru clasele de liceu și postliceală."
      breadcrumbs={[{ label: "Clase" }]}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map((item) => (
          <Card
            key={item.id}
            className="group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-0.5 hover:border-green-700/40 hover:shadow-green-700/10"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold tracking-tight text-foreground">{item.name}</h2>
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <DoorOpen className="size-5" />
              </span>
            </div>
            <p className="mt-2 text-sm font-medium text-green-900 dark:text-green-500">
              {item.specialization}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Profil: {item.profile}</p>
            <div className="mt-4 flex-1 space-y-1.5 border-t border-border pt-4 text-sm text-muted-foreground">
              <p>Diriginte: {item.teacher}</p>
              <p>Sala: {item.room}</p>
              {item.students > 0 ? (
                <p className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5" />
                  {item.students} elevi
                </p>
              ) : null}
            </div>
            <Link
              href={`/clase/${item.slug}`}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 transition-colors hover:text-green-700 dark:text-green-500 dark:hover:text-green-200"
            >
              Detalii clasă
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
