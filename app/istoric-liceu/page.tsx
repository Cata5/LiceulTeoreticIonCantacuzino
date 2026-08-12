import type { Metadata } from "next";
import Image from "next/image";
import { Calendar, GraduationCap, Building2, BookOpen } from "lucide-react";

import Layout from "@/components/Layout";

const publicBasePath = process.env.__NEXT_ROUTER_BASEPATH ?? "";
const ionCantacuzinoImagePath = `${publicBasePath}/images/ion-cantacuzino.png`;
const nurseImagePath = `${publicBasePath}/images/nurse1_1.jpg`;
const liceuImagePath = `${publicBasePath}/images/liceu1_1.jpg`;

export const metadata: Metadata = {
  title: "Istoric Liceu | Liceul Teoretic Ion Cantacuzino",
  description: "Istoricul liceului, reperele învățământului sanitar din Argeș și evoluția instituției până la forma actuală.",
};

export default function IstoricLiceuPage() {
  return (
    <Layout
      title="Istoric Liceu"
      description="Descoperiți povestea instituției noastre: de la personalitatea lui Ion Cantacuzino la evoluția învățământului sanitar argesean."
      breadcrumbs={[{ label: "Istoric liceu" }]}
    >
      <div className="space-y-24 pb-12">
        {/* Section 1: Ion Cantacuzino */}
        <section className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="order-2 lg:order-1 space-y-6">
            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-green-800 dark:text-green-600">
                Patronul Spiritual
              </h2>
              <h3 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Cine este Ion Cantacuzino?
              </h3>
            </div>
            
            <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
              <p>
                Născut la 25 noiembrie 1863, Ion Cantacuzino (cunoscut și ca Ioan Cantacuzino) a fost 
                un reputat medic și microbiolog român, recunoscut drept fondatorul școlii românești de 
                imunologie și patologie. Profesor universitar și membru al Academiei Române, și-a dedicat 
                viața științei.
              </p>
              <p>
                A desfășurat o vastă activitate privind vibrionul holeric și vaccinarea antiholerică. 
                Începând cu anul 1896, publică lucrări fundamentale în domeniul funcțiilor fagocitare 
                ale regnului animal și despre rolul fenomenelor electrofiziologice în mecanismele imunitare.
              </p>
              <p className="font-medium text-green-900 dark:text-green-500">
                S-a stins din viață la 14 ianuarie 1934, lăsând în urmă o moștenire științifică inestimabilă.
              </p>
            </div>
          </div>
          
          <div className="order-1 lg:order-2 relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-full ring-4 ring-green-50 dark:ring-green-950/50 shadow-2xl">
            <Image
              src={ionCantacuzinoImagePath}
              alt="Portret Ion Cantacuzino"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>
        </section>

        {/* Section 2: Invatamantul Sanitar */}
        <section className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl shadow-2xl ring-1 ring-border/50">
            <Image
              src={nurseImagePath}
              alt="Începuturile învățământului sanitar"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <p className="text-sm font-medium uppercase tracking-wider text-green-500">Anii &apos;60</p>
              <p className="mt-1 font-medium">Formarea primelor generații de asistenți medicali</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-green-800 dark:text-green-600">
                Tradiție și Excelență
              </h2>
              <h3 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Învățământul Sanitar
              </h3>
            </div>
            
            <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
              <p>
                În anii 1960 a fost luată hotărârea înființării în județul Argeș a învățământului 
                sanitar, factorii de decizie din acea vreme punând bazele unei școli dedicate.
              </p>
              <div className="pl-6 border-l-4 border-green-700/30 py-2 my-6 bg-green-50/50 dark:bg-green-950/10 rounded-r-xl">
                <p className="text-base italic">
                  Școala a funcționat strict în baza Decretului M.A.N. nr. 14/1955, a Consiliului de Miniștri 
                  nr. 91/1955, completate de H.C.M. nr. 1434/1956 și H.C.M. nr. 152/1960.
                </p>
              </div>
              <p>
                Specializările principale pentru pregătirea asistenților medicali acopereau nevoile 
                critice ale vremii: <span className="text-foreground font-medium">generală, pediatrie, obstetrică-ginecologie și farmacie</span>.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Despre Liceul Nostru */}
        <section className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="order-2 lg:order-1 space-y-6">
            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-green-800 dark:text-green-600">
                Evoluția Instituției
              </h2>
              <h3 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Despre Liceul Nostru
              </h3>
            </div>
            
            <p className="text-lg leading-relaxed text-muted-foreground">
              De-a lungul deceniilor, instituția a trecut printr-o serie de transformări structurale 
              și de denumire, adaptându-se constant la cerințele educaționale naționale.
            </p>

            <div className="grid gap-4 mt-8">
              {[
                { year: "1977", text: "Se ia hotărârea desființării Școlilor Sanitare din țară.", icon: Calendar },
                { year: "1980", text: "Se dă în folosință actualul sediu din cartierul Găvana, construit special pentru Liceul Sanitar.", icon: Building2 },
                { year: "1990", text: "Se reînființează Școala Postliceală Sanitară, funcționând alături de liceu.", icon: BookOpen },
                { year: "1994", text: "Instituția își schimbă numele în Grupul Școlar „Ion Cantacuzino”.", icon: GraduationCap },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-muted/50 border border-border/50 hover:bg-muted transition-colors">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/30 text-green-900 dark:text-green-600">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground">{item.year}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="order-1 lg:order-2 relative aspect-[4/5] w-full overflow-hidden rounded-xl shadow-2xl ring-1 ring-border/50">
            <Image
              src={liceuImagePath}
              alt="Clădirea Liceului Teoretic Ion Cantacuzino"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </section>

        {/* Section 4: Final timeline note */}
        <div className="relative overflow-hidden rounded-xl bg-green-950 px-6 py-12 sm:px-12 sm:py-16 shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.25),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.08),transparent_40%)]" />
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl mb-4">
              Prezentul și Viitorul
            </h3>
            <p className="text-lg leading-8 text-green-100">
              Din anul <strong>2011</strong>, Grupul Școlar „Ion Cantacuzino” și-a schimbat oficial 
              denumirea în <strong>Liceul Teoretic „Ion Cantacuzino”</strong>, continuând tradiția 
              de excelență în educație sub un nume ce reflectă deschiderea sa academică.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
