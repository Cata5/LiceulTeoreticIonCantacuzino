import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Oferta postliceala",
  description: "Programele postliceale in domeniul sanatate si asistenta pedagogica.",
};

const specializari = [
  {
    name: "Asistent Medical Generalist (AMG)",
    duration: "3 ani",
  },
  {
    name: "Asistent Medical de Farmacie (AMF)",
    duration: "3 ani",
  },
  {
    name: "Asistent pentru Ocrotirea Persoanelor Varstnice",
    duration: "2 ani",
  },
];

export default function OfertaPostlicealaPage() {
  return (
    <Layout
      title="Oferta educationala - Postliceala"
      description="Formare profesionala orientata spre competente practice si integrare rapida pe piata muncii."
      breadcrumbs={[
        { label: "Oferta educationala", href: "/oferta-educationala" },
        { label: "Postliceala" },
      ]}
    >
      <div className="space-y-4">
        {specializari.map((item) => (
          <Card key={item.name} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{item.name}</h2>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold">
                Durata: {item.duration}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Acces la laboratoare de specialitate, practica in unitati medicale partenere si
              mentorat profesional.
            </p>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
