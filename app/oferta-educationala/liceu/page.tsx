import type { Metadata } from "next";
import Link from "next/link";
import { Users, BookOpen, GraduationCap, TrendingUp, MonitorPlay, FlaskConical, Globe, Gavel } from "lucide-react";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getPagesData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Ofertă Educațională Liceu | Liceul Teoretic Ion Cantacuzino",
  description: "Descoperiți oferta educațională pentru învățământul liceal: profiluri, număr de locuri și ultimele medii de admitere.",
};

const oferte = [
  {
    profil: "Real",
    specializare: "Matematică-Informatică",
    clase: 1,
    locuri: 26,
    medii: "8.55 - 8.95",
    icon: MonitorPlay,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
    descriere: "Pregătire aprofundată în științe exacte și tehnologia informației, ideală pentru viitorii programatori și ingineri.",
  },
  {
    profil: "Real",
    specializare: "Științe ale Naturii",
    clase: 2,
    locuri: 52,
    medii: "8.42 - 9.05",
    icon: FlaskConical,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    descriere: "Focalizare pe biologie, chimie și fizică. Excelent pentru o carieră medicală, farmaceutică sau în cercetare.",
  },
  {
    profil: "Uman",
    specializare: "Filologie",
    clase: 2,
    locuri: 52,
    medii: "8.45 - 9.05",
    icon: Globe,
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
    descriere: "Studii lingvistice avansate, literatură și limbi străine, formând baze solide pentru științe umaniste.",
  },
  {
    profil: "Uman",
    specializare: "Științe Sociale",
    clase: 1,
    locuri: 26,
    medii: "8.52 - 8.90",
    icon: Gavel,
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
    descriere: "Orientare spre istorie, sociologie și psihologie, deschizând calea spre drept, administrație sau jurnalism.",
  },
];

export default function OfertaLiceuPage() {
  const pagesData = getPagesData();

  return (
    <Layout
      title="Învățământ Liceal"
      description="Pentru anul școlar 2025-2026, liceul nostru are în ofertă un număr de 6 clase a IX-a, acoperind atât profilul real, cât și cel uman."
      image={pagesData.ofertaEducationala.image}
      imageAlt={pagesData.ofertaEducationala.alt}
      breadcrumbs={[
        { label: "Oferta educațională", href: "/oferta-educationala" },
        { label: "Liceu" },
      ]}
    >
      <div className="space-y-12 pb-12">
        
        {/* Statistics Overview */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="flex items-center gap-4 p-6 border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">An Școlar</p>
              <h4 className="text-2xl font-bold text-foreground">2025-2026</h4>
            </div>
          </Card>
          
          <Card className="flex items-center gap-4 p-6 border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Clase a IX-a</p>
              <h4 className="text-2xl font-bold text-foreground">6 Clase</h4>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-6 border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Locuri</p>
              <h4 className="text-2xl font-bold text-foreground">156 Locuri</h4>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-6 border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Ultima Medie &apos;24</p>
              <h4 className="text-2xl font-bold text-foreground">8.42</h4>
            </div>
          </Card>
        </div>

        {/* Course Offerings Grid */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Specializări
            </h2>
            <p className="text-muted-foreground">
              Explorați detaliile fiecărei specializări pentru a alege traseul educațional potrivit.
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
                      Profil {item.profil}
                    </p>
                    <h3 className="text-xl font-bold text-foreground">{item.specializare}</h3>
                  </div>
                </div>
                
                <div className="px-6 pb-6">
                  <p className="text-muted-foreground mb-6">
                    {item.descriere}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-6">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Capacitate</p>
                      <p className="mt-1 font-semibold text-foreground">
                        {item.clase} {item.clase === 1 ? 'clasă' : 'clase'} / {item.locuri} locuri
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Medii Admitere (2024)</p>
                      <p className={`mt-1 font-semibold ${item.color}`}>
                        {item.medii}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-emerald-600 px-6 py-10 shadow-xl sm:px-12 sm:py-12">
          <div className="absolute inset-0 bg-[url('/noise.png')] opacity-10 mix-blend-overlay"></div>
          <div className="relative z-10 flex flex-col items-center text-center space-y-6">
            <h3 className="text-2xl font-bold tracking-tight text-white">Sunteți gata de înscriere?</h3>
            <p className="max-w-2xl text-lg text-emerald-50">
              Pentru informații suplimentare despre procesul de admitere, actele necesare sau detalii specifice fiecărui profil, echipa noastră vă stă la dispoziție.
            </p>
            <div className="flex justify-center">
              <Link href="/contact" className="inline-flex h-12 items-center justify-center rounded-full bg-white px-8 text-sm font-bold uppercase tracking-wider text-emerald-700 transition-transform hover:scale-105 active:scale-95 shadow-lg">
                Contactați Secretariatul
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
