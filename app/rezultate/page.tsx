import type { Metadata } from "next";
import Link from "next/link";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Rezultate",
  description: "Rezultate la bacalaureat, admitere si concursuri.",
};

const sections = [
  {
    title: "BAC",
    href: "/rezultate/bac",
    description: "Promovabilitate si statistici pe ani.",
  },
  {
    title: "Admitere",
    href: "/rezultate/admitere",
    description: "Medii de intrare si evolutie anuala.",
  },
  {
    title: "Concursuri",
    href: "/rezultate/concursuri",
    description: "Performante la olimpiade si competitii.",
  },
];

export default function RezultatePage() {
  return (
    <Layout
      title="Rezultate"
      description="Rezultatele la concursuri, olimpiade, bacalaureat si admitere."
      breadcrumbs={[{ label: "Rezultate" }]}
    >
      <div className="grid gap-5 md:grid-cols-3">
        {sections.map((item) => (
          <Card key={item.title} className="p-6">
            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
            <Link
              href={item.href}
              className="mt-4 inline-block text-sm font-semibold text-emerald-700 dark:text-emerald-300"
            >
              Vezi rezultate
            </Link>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
