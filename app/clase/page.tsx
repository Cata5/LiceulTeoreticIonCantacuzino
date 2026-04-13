import type { Metadata } from "next";
import Link from "next/link";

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
          <Card key={item.id} className="p-5">
            <h2 className="text-lg font-semibold">{item.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{item.specialization}</p>
            <p className="text-sm text-muted-foreground">Tip: {item.profile}</p>
            <p className="text-sm text-muted-foreground">Diriginte: {item.teacher}</p>
            <p className="text-sm text-muted-foreground">Sala: {item.room}</p>
            <Link
              href={`/clase/${item.slug}`}
              className="mt-3 inline-block text-sm font-semibold text-emerald-700 dark:text-emerald-300"
            >
              Detalii clasă
            </Link>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
