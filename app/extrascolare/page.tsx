import type { Metadata } from "next";
import { Globe2, HeartHandshake, Leaf, Medal } from "lucide-react";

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
    icon: HeartHandshake,
  },
  {
    title: "Club Eco School",
    description: "Acțiuni de reciclare, plantări și educație pentru sustenabilitate.",
    icon: Leaf,
  },
  {
    title: "Olimpiade și concursuri",
    description: "Pregătire suplimentară și participare la competiții școlare.",
    icon: Medal,
  },
  {
    title: "Schimburi internaționale",
    description: "Parteneriate Erasmus+ pentru învățare colaborativă europeană.",
    icon: Globe2,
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
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <Card
              key={activity.title}
              className="group flex gap-5 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-green-700/40 hover:shadow-green-700/10"
            >
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <Icon className="size-6" />
              </span>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-foreground">{activity.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{activity.description}</p>
              </div>
            </Card>
          );
        })}
      </div>
    </Layout>
  );
}
