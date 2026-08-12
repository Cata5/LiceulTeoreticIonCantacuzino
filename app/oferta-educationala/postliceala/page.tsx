import type { Metadata } from "next";
import Link from "next/link";
import { HeartPulse, Pill, Stethoscope } from "lucide-react";

import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPagesData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Ofertă Educațională Postliceală | Liceul Teoretic Ion Cantacuzino",
  description:
    "Oferta educațională pentru învățământul postliceal sanitar: specializările Asistent medical generalist și Asistent medical de farmacie.",
};

const oferte = [
  {
    specializare: "Asistent medical generalist",
    acronim: "AMG",
    icon: HeartPulse,
    descriere:
      "Program de formare profesională pentru îngrijirea pacienților, pregătind absolvenții pentru activitatea în spitale, clinici și centre de sănătate.",
  },
  {
    specializare: "Asistent medical de farmacie",
    acronim: "AMF",
    icon: Pill,
    descriere:
      "Pregătire în domeniul farmaceutic: eliberarea medicamentelor, consilierea pacienților și gestiunea activității din farmacii.",
  },
];

export default function OfertaPostlicealaPage() {
  const pagesData = getPagesData();

  return (
    <Layout
      title="Învățământ postliceal"
      description="Școală postliceală sanitară cu programe de formare profesională în domeniul sănătate și asistență pedagogică."
      image={pagesData.ofertaEducationala.image}
      imageAlt={pagesData.ofertaEducationala.alt}
      breadcrumbs={[
        { label: "Oferta educațională", href: "/oferta-educationala" },
        { label: "Postliceală" },
      ]}
    >
      <div className="space-y-12 pb-12">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Specializări disponibile
          </h2>
          <p className="text-muted-foreground">
            Programele de formare profesională sunt orientate spre practică și integrarea rapidă
            pe piața muncii.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {oferte.map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.acronim}
                className="flex flex-col p-7 transition-colors hover:border-primary"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-900">
                    <Icon className="size-6" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Sănătate și asistență pedagogică
                    </p>
                    <h3 className="text-xl font-bold text-foreground">
                      {item.specializare} ({item.acronim})
                    </h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {item.descriere}
                </p>
              </Card>
            );
          })}
        </div>

        {/* Admission information */}
        <Card className="border-l-4 border-l-primary p-7">
          <div className="flex items-start gap-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-900">
              <Stethoscope className="size-6" />
            </span>
            <div>
              <h3 className="text-xl font-bold tracking-tight">Admiterea la școala postliceală sanitară</h3>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Admiterea se organizează conform calendarului publicat de unitate. Planul de
                școlarizare, cererea de înscriere și bibliografia examenului sunt publicate în
                secțiunile Noutăți și Documente, precum și la avizierul școlii.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/noutati">Vezi anunțurile de admitere</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/contact">Contactați secretariatul</Link>
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
