import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getAllClasses, getScheduleBlocks } from "@/lib/content";

export const metadata: Metadata = {
  title: "Orar",
  description: "Orarul claselor si intervalele orare pentru cursuri.",
};

export default function OrarPage() {
  const scheduleBlocks = getScheduleBlocks();
  const classes = getAllClasses().slice(0, 6);

  return (
    <Layout
      title="Orar"
      description="Consultati intervalele orare si repartizarea orientativa pe clase."
      breadcrumbs={[{ label: "Orar" }]}
    >
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <h2 className="text-lg font-semibold">Intervale orare</h2>
          <div className="mt-4 space-y-3">
            {scheduleBlocks.map((block) => (
              <div key={block.interval} className="flex items-center justify-between rounded-2xl bg-accent/70 px-3 py-2 text-sm">
                <span className="font-medium">{block.note}</span>
                <span>{block.interval}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-semibold">Clase monitorizate</h2>
          <div className="mt-4 space-y-2 text-sm">
            {classes.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-2xl bg-background/70 px-3 py-2">
                <span className="font-medium">{item.name}</span>
                <span className="text-muted-foreground">{item.specialization}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Layout>
  );
}
