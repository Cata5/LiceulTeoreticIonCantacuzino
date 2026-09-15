import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, GraduationCap, HeartPulse } from "lucide-react";

import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPagesData } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const pagesData = getPagesData();
  return {
    title: pagesData.ofertaEducationala.title,
    description: pagesData.ofertaEducationala.description,
  };
}

const options = [
  {
    title: "Învățământ liceal",
    href: "/oferta-educationala/liceu",
    secondaryLink: "/oferta-educationala/liceu/medii-anteriori",
    secondaryText: "Vezi medii ani anteriori",
    description:
      "Specializări teoretice adaptate cerințelor actuale: științe ale naturii, filologie, științe sociale, matematică-informatică.",
    highlights: [
      "Profiluri teoretice cu pregătire pentru BAC",
      "Laboratoare moderne și proiecte interdisciplinare",
      "Orientare academică și vocațională",
    ],
    icon: GraduationCap,
  },
  {
    title: "Învățământ postliceal",
    href: "/oferta-educationala/postliceala",
    description:
      "Programe profesionale pentru sănătate și asistență pedagogică (AMG și AMF), orientate spre practică.",
    highlights: [
      "Calificări cerute pe piața muncii",
      "Stagii de practică în parteneriat cu instituții",
      "Focus pe competențe profesionale aplicate",
    ],
    icon: HeartPulse,
  },
];

export default function OfertaEducationalaPage() {
  const pagesData = getPagesData();

  return (
    <Layout
      title={pagesData.ofertaEducationala.title}
      description={pagesData.ofertaEducationala.description}
      breadcrumbs={[{ label: "Ofertă educațională" }]}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {options.map((option) => {
          const Icon = option.icon;

          return (
            <Card
              key={option.title}
              className="group flex flex-col overflow-hidden p-0 transition duration-300 hover:-translate-y-0.5 hover:border-green-700/40 hover:shadow-green-700/10"
            >
              <div className="flex flex-1 flex-col p-8">
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                    <Icon className="size-7 stroke-[1.5]" />
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight">{option.title}</h2>
                </div>
                <p className="mb-8 text-base text-muted-foreground">{option.description}</p>
                <div className="mb-8 flex-1">
                  <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Repere
                  </h3>
                  <ul className="space-y-4">
                    {option.highlights.map((item) => (
                      <li key={item} className="flex gap-3">
                        <div className="mt-1.5 size-2 shrink-0 rounded-full bg-green-700" />
                        <span className="text-foreground/90 leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-border/50 pt-6">
                  <Button asChild className="w-full sm:w-auto">
                    <Link href={option.href}>
                      Descoperă detaliile
                      <ChevronRight className="size-4" />
                    </Link>
                  </Button>
                  {option.secondaryLink && (
                    <Button asChild variant="outline" className="w-full sm:w-auto">
                      <Link href={option.secondaryLink}>{option.secondaryText}</Link>
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </Layout>
  );
}
