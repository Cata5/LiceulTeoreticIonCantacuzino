import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Extrașcolare",
  description: "Activități extrașcolare, proiecte locale, naționale și internaționale.",
};

const activities = [
  {
    title: "Voluntariat pentru sănătate",
    description: "Campanii locale de prevenție și educație pentru sănătate.",
  },
  {
    title: "Club Eco School",
    description: "Acțiuni de reciclare, plantări și educație pentru sustenabilitate.",
  },
  {
    title: "Olimpiade și concursuri",
    description: "Pregătire suplimentară și participare la competiții școlare.",
  },
  {
    title: "Schimburi internaționale",
    description: "Parteneriate Erasmus+ pentru învățare colaborativă europeană.",
  },
];

export default function ExtrascolarePage() {
  return (
    <Layout
      title="Extrașcolare"
      description="Activități care completează formarea academică prin experiențe practice și sociale."
      breadcrumbs={[{ label: "Extrașcolare" }]}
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
