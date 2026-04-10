import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Extrascolare",
  description: "Activitati extrascolare, proiecte locale, nationale si internationale.",
};

const activities = [
  {
    title: "Voluntariat pentru sanatate",
    description: "Campanii locale de preventie si educatie pentru sanatate.",
  },
  {
    title: "Club Eco School",
    description: "Actiuni de reciclare, plantari si educatie pentru sustenabilitate.",
  },
  {
    title: "Olimpiade si concursuri",
    description: "Pregatire suplimentara si participare la competitii scolare.",
  },
  {
    title: "Schimburi internationale",
    description: "Parteneriate Erasmus+ pentru invatare colaborativa europeana.",
  },
];

export default function ExtrascolarePage() {
  return (
    <Layout
      title="Extrascolare"
      description="Activitati care completeaza formarea academica prin experiente practice si sociale."
      breadcrumbs={[{ label: "Extrascolare" }]}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {activities.map((activity) => (
          <Card key={activity.title} className="p-6">
            <h2 className="text-lg font-semibold">{activity.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{activity.description}</p>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
