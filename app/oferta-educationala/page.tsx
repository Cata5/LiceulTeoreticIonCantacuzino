import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, GraduationCap, HeartPulse } from "lucide-react";

import Layout from "@/components/Layout";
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
    description:
      "Specializări teoretice adaptate cerințelor actuale: științe ale naturii, filologie, științe sociale, matematică-informatică.",
    highlights: [
      "Profiluri teoretice cu pregătire pentru BAC",
      "Laboratoare moderne și proiecte interdisciplinare",
      "Orientare academică și vocațională",
    ],
    icon: GraduationCap,
    accent: "from-sky-500/80 via-cyan-500/60 to-emerald-500/80",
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
    accent: "from-emerald-500/80 via-teal-500/60 to-sky-500/80",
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
              className="group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:border-emerald-500/30 hover:shadow-lg dark:hover:shadow-emerald-900/20"
            >
              <div className="flex flex-1 flex-col p-8">
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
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
                        <div className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-500" />
                        <span className="text-foreground/90 leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-auto border-t border-border/50 pt-6">
                  <Link
                    href={option.href}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700 sm:w-auto"
                  >
                    Descoperă detaliile
                    <ChevronRight className="size-4" />
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </Layout>
  );
}
