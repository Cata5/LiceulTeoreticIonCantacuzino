import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award, GraduationCap, Trophy, ClipboardCheck } from "lucide-react";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getCustomResultSections } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rezultate",
  description: "Rezultate la bacalaureat, admitere și secțiuni noi.",
};

export default function RezultatePage() {
  const customSections = getCustomResultSections();

  const allSections = [
    {
      title: "Examenul de Bacalaureat",
      href: "/rezultate/bac",
      description: "Tabel nominal cu notele la Română, Matematică, Proba 3 și Mediile finale ale candidaților.",
      icon: GraduationCap,
    },
    {
      title: "Admitere în Clasa a IX-a",
      href: "/rezultate/admitere",
      description: "Tabelul elevilor admiși: note la Română, Matematică și mediile de admitere pe specializări.",
      icon: Award,
    },
    ...customSections.map((sec) => ({
      title: sec.title,
      href: `/rezultate/${sec.slug}`,
      description:
        sec.description ||
        `Tabel cu rezultatele oficiale obținute de elevi la ${sec.title}.`,
      icon: ClipboardCheck,
    })),
    {
      title: "Olimpiade & Concursuri",
      href: "/rezultate/concursuri",
      description: "Performanțe remarcabile, distincții și premii obținute la etapele județene și naționale.",
      icon: Trophy,
    },
  ];

  return (
    <Layout
      title="Rezultate"
      description="Rezultatele la examene, admitere, concursuri și secțiuni speciale."
      breadcrumbs={[{ label: "Rezultate" }]}
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {allSections.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.href}
              className="group flex h-full flex-col p-6 transition duration-300 hover:-translate-y-0.5 hover:border-green-700/40 hover:shadow-green-700/10"
            >
              <span className="inline-flex size-12 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <Icon className="size-6" />
              </span>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">{item.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{item.description}</p>
              <Link
                href={item.href}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 transition-colors hover:text-green-700 dark:text-green-500 dark:hover:text-green-200"
              >
                Vezi rezultate
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Card>
          );
        })}
      </div>
    </Layout>
  );
}
