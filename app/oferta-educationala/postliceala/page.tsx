import type { Metadata } from "next";
import Link from "next/link";
import { Users, Pill, HeartPulse, GraduationCap, Building2, BookOpen } from "lucide-react";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getPagesData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Ofertă Educațională Postliceală | Liceul Teoretic Ion Cantacuzino",
  description: "Oferta educațională pentru învățământul postliceal sanitar: specializări, locuri la buget și taxă pentru anul curent.",
};

const oferte = [
  {
    specializare: "Asistent Medical Generalist",
    acronim: "AMG",
    claseBuget: 1,
    locuriBuget: 28,
    claseTaxa: 1,
    locuriTaxa: 28,
    domeniu: "Sănătate și asistență pedagogică",
    icon: HeartPulse,
    color: "text-rose-600 dark:text-rose-400",
    bgColor: "bg-rose-100 dark:bg-rose-900/30",
    descriere: "Program integrat pentru obținerea competențelor referitoare la îngrijirea pacienților. Pregătește viitorii profesioniști pentru lucrul în spitale, clinici și centre de sănătate.",
  },
  {
    specializare: "Asistent Medical de Farmacie",
    acronim: "AMF",
    claseBuget: 1,
    locuriBuget: 28,
    claseTaxa: 0,
    locuriTaxa: 0,
    domeniu: "Sănătate și asistență pedagogică",
    icon: Pill,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    descriere: "Pregătire aprofundată în domeniul farmaceutic, acoperind eliberarea medicamentelor, consilierea pacienților, precum și gestiunea fluxului tehnologic din farmacii.",
  },
];

export default function OfertaPostlicealaPage() {
  const pagesData = getPagesData();

  return (
    <Layout
      title="Învățământ Postliceal"
      description="Pentru anul școlar 2025-2026, școala noastră postliceală sanitară oferă specializări de top în domeniu, având clase atât la buget, cât și cu taxă."
      image={pagesData.ofertaEducationala.image}
      imageAlt={pagesData.ofertaEducationala.alt}
      breadcrumbs={[
        { label: "Oferta educațională", href: "/oferta-educationala" },
        { label: "Postliceală" },
      ]}
    >
      <div className="space-y-12 pb-12">
        
        {/* Statistics Overview */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="flex items-center gap-4 p-6 border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">An Școlar</p>
              <h4 className="text-2xl font-bold text-foreground">2025-2026</h4>
            </div>
          </Card>
          
          <Card className="flex items-center gap-4 p-6 border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Clase Anul I</p>
              <h4 className="text-2xl font-bold text-foreground">3 Clase</h4>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-6 border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Locuri</p>
              <h4 className="text-2xl font-bold text-foreground">84 Locuri</h4>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-6 border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Locuri la Buget</p>
              <h4 className="text-2xl font-bold text-foreground">56 Locuri</h4>
            </div>
          </Card>
        </div>

        {/* Course Offerings Grid */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Specializări Disponibile
            </h2>
            <p className="text-muted-foreground">
              Programele noastre de formare profesională sunt orientate spre excelența practică și integrarea rapidă pe piața muncii.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {oferte.map((item, idx) => (
              <Card key={idx} className="flex flex-col overflow-hidden transition-all hover:shadow-md">
                <div className="flex items-start gap-4 p-6">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.bgColor} ${item.color}`}>
                    <item.icon className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      {item.domeniu}
                    </p>
                    <h3 className="text-xl font-bold text-foreground">{item.specializare} ({item.acronim})</h3>
                  </div>
                </div>
                
                <div className="px-6 pb-6">
                  <p className="text-muted-foreground mb-6">
                    {item.descriere}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-6">
                    {item.claseBuget > 0 && (
                      <div className="rounded-lg bg-green-50 dark:bg-green-950/20 p-3 border border-green-100 dark:border-green-900/30">
                        <p className="text-sm font-semibold text-green-700 dark:text-green-400">Fără Taxă (Buget)</p>
                        <p className="mt-1 font-medium text-foreground">
                          {item.claseBuget} {item.claseBuget === 1 ? 'clasă' : 'clase'} / {item.locuriBuget} locuri
                        </p>
                      </div>
                    )}
                    
                    {item.claseTaxa > 0 ? (
                      <div className="rounded-lg bg-orange-50 dark:bg-orange-950/20 p-3 border border-orange-100 dark:border-orange-900/30">
                        <p className="text-sm font-semibold text-orange-700 dark:text-orange-400">Cu Taxă</p>
                        <p className="mt-1 font-medium text-foreground">
                          {item.claseTaxa} {item.claseTaxa === 1 ? 'clasă' : 'clase'} / {item.locuriTaxa} locuri
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center rounded-lg bg-muted/50 p-3 border border-border/50">
                        <p className="text-sm text-muted-foreground italic">Fără clase cu taxă în acest an școlar</p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-blue-600 px-6 py-10 shadow-xl sm:px-12 sm:py-12">
          <div className="absolute inset-0 bg-[url('/noise.png')] opacity-10 mix-blend-overlay"></div>
          <div className="relative z-10 flex flex-col items-center text-center space-y-6">
            <h3 className="text-2xl font-bold tracking-tight text-white">Începeți o carieră de succes în domeniul sanitar!</h3>
            <p className="max-w-2xl text-lg text-blue-50">
              Absolvenții obțin calificări recunoscute național și internațional, cu acces la laboratoare moderne și practică în spitale partenere. Vă așteptăm cu drag!
            </p>
            <div className="flex justify-center">
              <Link href="/contact" className="inline-flex h-12 items-center justify-center rounded-full bg-white px-8 text-sm font-bold uppercase tracking-wider text-blue-700 transition-transform hover:scale-105 active:scale-95 shadow-lg">
                Informații și Înscrieri
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
