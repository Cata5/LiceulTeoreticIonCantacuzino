import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Oferta liceu",
  description: "Specializarile de liceu disponibile pentru anul scolar curent.",
};

const specializari = [
  "Matematica-Informatica",
  "Stiinte ale naturii",
  "Stiinte sociale",
  "Filologie",
];

export default function OfertaLiceuPage() {
  return (
    <Layout
      title="Oferta educationala - Liceu"
      description="Profiluri teoretice cu accent pe performanta academica si pregatire pentru invatamant superior."
      breadcrumbs={[
        { label: "Oferta educationala", href: "/oferta-educationala" },
        { label: "Liceu" },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {specializari.map((item) => (
          <Card key={item} className="p-5">
            <h2 className="text-lg font-semibold">{item}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Curriculum modern, activitati practice, simulare examene si orientare profesionala.
            </p>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
