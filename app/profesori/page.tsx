import type { Metadata } from "next";
import Image from "next/image";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getAllTeachers } from "@/lib/content";

export const metadata: Metadata = {
  title: "Profesori",
  description: "Echipa didactica a Liceului Teoretic Ion Cantacuzino.",
};

function getInitials(name: string) {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function ProfesoriPage() {
  const teachers = getAllTeachers();

  return (
    <Layout
      title="Profesori"
      description="Cadre didactice cu experienta, implicate in formarea academica si umana a elevilor."
      breadcrumbs={[{ label: "Profesori" }]}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {teachers.map((teacher) => (
          <Card key={teacher.id} className="overflow-hidden p-0">
            {teacher.image && teacher.image.trim().length > 0 ? (
              <div className="relative h-52">
                <Image
                  src={teacher.image}
                  alt={teacher.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
            ) : (
              <div className="flex h-52 items-center justify-center bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-sky-500/20">
                <span className="rounded-full border border-emerald-500/30 bg-white/70 px-5 py-3 text-2xl font-bold text-emerald-700 dark:bg-black/20 dark:text-emerald-300">
                  {getInitials(teacher.name)}
                </span>
              </div>
            )}
            <div className="p-4">
              <h2 className="text-base font-semibold">{teacher.name}</h2>
              {teacher.role ? <p className="mt-1 text-sm text-muted-foreground">{teacher.role}</p> : null}
              <p className="text-sm text-muted-foreground">{teacher.subject}</p>
              {teacher.email ? <p className="mt-2 text-xs text-muted-foreground">{teacher.email}</p> : null}
            </div>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
