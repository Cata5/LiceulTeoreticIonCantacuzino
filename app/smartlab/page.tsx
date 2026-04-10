import type { Metadata } from "next";
import Image from "next/image";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "SmartLab",
  description: "Laborator inteligent pentru invatare digitala, robotica si inovatie STEM.",
};

const features = [
  "Table interactive si proiectie colaborativa",
  "Kituri de robotica educationala",
  "Imprimare 3D si modelare",
  "Ateliere de programare aplicata",
];

export default function SmartLabPage() {
  return (
    <Layout
      title="SmartLab"
      description="Spatiu modern de invatare unde elevii experimenteaza, construiesc si inoveaza."
      breadcrumbs={[{ label: "SmartLab" }]}
    >
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative h-[320px] overflow-hidden rounded-3xl border border-white/30">
          <Image
            src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=80"
            alt="Laborator SmartLab"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 60vw"
          />
        </div>
        <Card className="p-6">
          <h2 className="text-xl font-semibold">Ce gasesti in SmartLab</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {features.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </Card>
      </div>
    </Layout>
  );
}
