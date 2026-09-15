import type { Metadata } from "next";
import Link from "next/link";
import { FlaskConical, Gavel, Globe, GraduationCap, MonitorPlay } from "lucide-react";

import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPagesData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Ofertă Educațională Liceu | Liceul Teoretic Ion Cantacuzino",
  description:
    "Descoperiți oferta educațională pentru învățământul liceal: profiluri teoretice, specializări și informații despre admitere.",
};

const oferte = [
  {
    profil: "Real",
    specializare: "Matematică-Informatică",
    icon: MonitorPlay,
    descriere:
      "Pregătire aprofundată în științe exacte și tehnologia informației, pentru elevii care doresc să urmeze studii universitare în domenii tehnice.",
  },
  {
    profil: "Real",
    specializare: "Științe ale naturii",
    icon: FlaskConical,
    descriere:
      "Focalizare pe biologie, chimie și fizică, pregătind pentru studii în domeniul medical, farmaceutic sau al cercetării.",
  },
  {
    profil: "Uman",
    specializare: "Filologie",
    icon: Globe,
    descriere:
      "Studii lingvistice avansate, literatură și limbi străine, cu deschidere spre științe umaniste.",
  },
  {
    profil: "Uman",
    specializare: "Științe sociale",
    icon: Gavel,
    descriere:
      "Orientare spre istorie, sociologie și psihologie, cu acces spre drept, administrație sau jurnalism.",
  },
];

export default function OfertaLiceuPage() {
  const pagesData = getPagesData();

  return (
    <Layout
      title="Învățământ liceal"
      description="Profiluri teoretice pentru elevii de gimnaziu care se pregătesc pentru examenul de bacalaureat și studii universitare."
      image={pagesData.ofertaEducationala.image}
      imageAlt={pagesData.ofertaEducationala.alt}
      breadcrumbs={[
        { label: "Oferta educațională", href: "/oferta-educationala" },
        { label: "Liceu" },
      ]}
    >
      <div className="space-y-12 pb-12">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Specializări</h2>
          <p className="text-muted-foreground">
            Liceul oferă profiluri teoretice, atât pe filiera reală, cât și pe cea umanistă.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {oferte.map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.specializare}
                className="flex flex-col p-7 transition-colors hover:border-primary"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-900">
                    <Icon className="size-6" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Profil {item.profil}
                    </p>
                    <h3 className="text-xl font-bold text-foreground">{item.specializare}</h3>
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
              <GraduationCap className="size-6" />
            </span>
            <div>
              <h3 className="text-xl font-bold tracking-tight">Admiterea în clasa a IX-a</h3>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Înscrierea elevilor în clasa a IX-a se face conform calendarului național de
                admitere în învățământul liceal. Anunțurile și documentele necesare sunt
                publicate în secțiunile Noutăți și Documente, precum și la avizierul unității.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/noutati">Vezi anunțurile de admitere</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/contact">Contactați secretariatul</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/oferta-educationala/liceu/medii-anteriori">
                    Vezi medii ani anteriori
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
