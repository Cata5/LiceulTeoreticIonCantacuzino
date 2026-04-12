import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, GraduationCap, HeartPulse } from "lucide-react";

import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      image={pagesData.ofertaEducationala.image}
      imageAlt={pagesData.ofertaEducationala.alt}
      breadcrumbs={[{ label: "Ofertă educațională" }]}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {options.map((option) => {
          const Icon = option.icon;

          return (
            <Card
              key={option.title}
              className="group overflow-hidden p-0 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/15"
            >
              <div className={`h-1.5 bg-gradient-to-r ${option.accent}`} />
              <CardHeader className="p-6 pb-3">
                <div className="flex items-start justify-between gap-4">
                  <CardTitle className="text-2xl tracking-tight sm:text-3xl">{option.title}</CardTitle>
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-accent/90 text-emerald-700 dark:text-emerald-300">
                    <Icon className="size-5" />
                  </span>
                </div>
              </CardHeader>
              <CardContent className="px-6 pb-6">
                <p className="text-sm text-muted-foreground sm:text-base">{option.description}</p>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {option.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 rounded-full bg-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={option.href}
                  className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 transition group-hover:gap-2 dark:text-emerald-300"
                >
                  Vezi detalii
                  <ChevronRight className="size-4" />
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </Layout>
  );
}
