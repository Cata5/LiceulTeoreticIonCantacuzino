import type { Metadata } from "next";
import { Check, FlaskConical } from "lucide-react";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "SmartLab",
  description: "Laborator inteligent pentru învățare digitală, robotică și inovație STEM.",
};

const features = [
  "Ateliere de robotică educațională",
  "Modelare și imprimare 3D",
  "Programare aplicată și automatizări",
  "Activități STEM interdisciplinare",
];

export default function SmartLabPage() {
  return (
    <Layout
      title="SmartLab"
      description="Spațiu modern de învățare în care elevii experimentează, construiesc și învață prin practică."
      breadcrumbs={[{ label: "SmartLab" }]}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <Card className="flex h-full flex-col items-start justify-center bg-green-50/60 p-8">
          <span className="inline-flex size-14 items-center justify-center rounded-xl bg-green-100 text-green-900">
            <FlaskConical className="size-7" />
          </span>
          <h2 className="mt-5 text-xl font-bold tracking-tight">Laborator inteligent</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            În cadrul SmartLab, elevii participă la ateliere practice de robotică, programare și
            modelare 3D, în parteneriat cu specialiști din domeniul IT și profesori de științe.
          </p>
        </Card>

        <Card className="flex h-full flex-col p-8">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Activități în SmartLab
          </h2>
          <ul className="mt-5 flex-1 space-y-3">
            {features.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-900">
                  <Check className="size-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Layout>
  );
}
