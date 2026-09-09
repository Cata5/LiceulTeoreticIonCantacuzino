import type { Metadata } from "next";
import { BookOpen, CheckCircle, FileCode2, Scale, AlertCircle, ShieldAlert } from "lucide-react";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getPagesData, getSettingsData } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Termeni și Condiții de Utilizare | Liceul Teoretic Ion Cantacuzino",
  description:
    "Condițiile generale de utilizare a platformei web oficiale a Liceului Teoretic „Ion Cantacuzino” din Pitești.",
};

export default function TermeniSiConditiiPage() {
  const settings = getSettingsData();
  const pagesData = getPagesData();
  const { site } = settings;
  const termeni = pagesData.termeniSiConditii;

  const title = termeni?.title || "Termeni și Condiții";
  const description =
    termeni?.description ||
    "Regulile și principiile de utilizare a site-ului web oficial al Liceului Teoretic „Ion Cantacuzino” Pitești.";
  const dispozitiiGenerale =
    termeni?.dispozitiiGenerale ||
    `Prezentul document stabilește termenii și condițiile de utilizare a site-ului oficial al unității de învățământ preuniversitar de stat ${site.name}. Prin navigarea pe acest site, acceptați necondiționat termenii prezentați mai jos.`;
  const scopulPlatformei =
    termeni?.scopulPlatformei ||
    "Site-ul este creat și administrat cu scop educațional, civic și de utilitate publică, pentru a facilita informarea elevilor, părinților și publicului privind oferta educațională, orarul cursurilor, calendarele examenelor și proiectele liceului.";
  const proprietateIntelectuala =
    termeni?.proprietateIntelectuala ||
    "Toate materialele publicate pe acest site (inclusiv sigla și elementele de identitate vizuală ale liceului, articolele de presă școlară, numerele revistei liceului, fotografiile și documentele) sunt protejate de legislația privind dreptul de autor (Legea nr. 8/1996). Preluarea este permisă doar în scop educațional și non-comercial cu citarea sursei.";
  const acurateteInformatii =
    termeni?.acurateteInformatii ||
    "Conducerea și colectivul liceului depun toate eforturile pentru ca datele publicate să fie actuale și corecte. Cu toate acestea, în cazul oricăror neconcordanțe apărute ca urmare a unor modificări de ultim moment, documentele aprobate oficial de Consiliul de Administrație și afișate la avizierul fizic al liceului prevalează din punct de vedere juridic.";
  const utilizareAcceptabila =
    termeni?.utilizareAcceptabila ||
    "Utilizatorii se obligă să nu utilizeze formularele de contact pentru mesaje nesolicitate (spam), conținut calomnios sau tentative de compromitere a securității platformei. Orice tentativă de acces neautorizat va fi sesizată autorităților competente.";
  const contactLitigii =
    termeni?.contactLitigii ||
    "Pentru orice întrebări sau sesizări privind termenii de utilizare, vă rugăm să vă adresați secretariatului liceului la telefon (+40 248) 282 250 sau prin email la liceulteoreticioncantacuzino@yahoo.com.";

  return (
    <Layout
      title={title}
      description={description}
      breadcrumbs={[{ label: "Termeni și condiții" }]}
    >
      <div className="mx-auto max-w-4xl space-y-8 pb-12">
        <Card className="p-6 sm:p-8 bg-muted/40 border-border">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-primary/10 p-2.5 text-primary shrink-0">
              <Scale className="size-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">Dispoziții generale</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                {dispozitiiGenerale}
              </p>
            </div>
          </div>
        </Card>

        {/* 1. Scopul platformei */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <BookOpen className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">1. Scopul platformei</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {scopulPlatformei}
          </p>
        </section>

        {/* 2. Drepturi de autor */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <FileCode2 className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">2. Proprietate intelectuală</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {proprietateIntelectuala}
          </p>
        </section>

        {/* 3. Acuratețea informațiilor */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <CheckCircle className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">3. Acuratețea și valabilitatea informațiilor</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {acurateteInformatii}
          </p>
        </section>

        {/* 4. Conduită și securitate */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <ShieldAlert className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">4. Utilizare acceptabilă și securitate tehnică</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {utilizareAcceptabila}
          </p>
        </section>

        {/* 5. Contact și litigii */}
        <section className="space-y-3 pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-foreground">
            <AlertCircle className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">5. Contact, legislație și litigii</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {contactLitigii}
          </p>
          <p className="text-xs text-muted-foreground pt-2">
            Ultima actualizare administrată direct prin panoul de control al liceului.
          </p>
        </section>
      </div>
    </Layout>
  );
}
