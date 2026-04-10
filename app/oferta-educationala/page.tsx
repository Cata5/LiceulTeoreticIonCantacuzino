import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, GraduationCap, HeartPulse } from "lucide-react";

import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPagesData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Oferta educationala",
  description: "Descopera programele de invatamant liceal si postliceal.",
};

const options = [
  {
    title: "Invatamant liceal",
    href: "/oferta-educationala/liceu",
    description:
      "Specializari teoretice adaptate cerintelor actuale: stiinte ale naturii, filologie, stiinte sociale, matematica-informatica.",
    highlights: [
      "Profiluri teoretice cu pregatire pentru BAC",
      "Laboratoare moderne si proiecte interdisciplinare",
      "Orientare academica si vocationala",
    ],
    icon: GraduationCap,
    accent: "from-sky-500/80 via-cyan-500/60 to-emerald-500/80",
  },
  {
    title: "Invatamant postliceal",
    href: "/oferta-educationala/postliceala",
    description:
      "Programe profesionale pentru sanatate si asistenta pedagogica (AMG si AMF), orientate spre practica.",
    highlights: [
      "Calificari cerute pe piata muncii",
      "Stagii de practica in parteneriat cu institutii",
      "Focus pe competente profesionale aplicate",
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
      breadcrumbs={[{ label: "Oferta educationala" }]}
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
