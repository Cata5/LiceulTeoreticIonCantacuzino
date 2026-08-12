import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award, GraduationCap, Trophy } from "lucide-react";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Rezultate",
  description: "Rezultate la bacalaureat, admitere și concursuri.",
};

const sections = [
  {
    title: "BAC",
    href: "/rezultate/bac",
    description: "Promovabilitate și statistici pe ani.",
    icon: GraduationCap,
  },
  {
    title: "Admitere",
    href: "/rezultate/admitere",
    description: "Medii de intrare și evoluție anuală.",
    icon: Award,
  },
  {
    title: "Concursuri",
    href: "/rezultate/concursuri",
    description: "Performanțe la olimpiade și competiții.",
    icon: Trophy,
  },
];

export default function RezultatePage() {
  return (
    <Layout
      title="Rezultate"
      description="Rezultatele la concursuri, olimpiade, bacalaureat și admitere."
      breadcrumbs={[{ label: "Rezultate" }]}
    >
      <div className="grid gap-5 md:grid-cols-3">
        {sections.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.title}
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
