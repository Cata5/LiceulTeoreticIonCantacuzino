import type { Metadata } from "next";
import { ShieldCheck, Lock, FileText, UserCheck, Mail, Building } from "lucide-react";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getSettingsData } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Politică de Confidențialitate (GDPR) | Liceul Teoretic Ion Cantacuzino",
  description:
    "Informare privind prelucrarea și protecția datelor cu caracter personal conform Regulamentului (UE) 2016/679 (GDPR) la Liceul Teoretic „Ion Cantacuzino” Pitești.",
};

export default function PoliticaConfidentialitatePage() {
  const settings = getSettingsData();
  const { site } = settings;

  return (
    <Layout
      title="Politică de Confidențialitate"
      description="Protecția datelor dumneavoastră cu caracter personal este o prioritate pentru Liceul Teoretic „Ion Cantacuzino” Pitești."
      breadcrumbs={[{ label: "Politică de confidențialitate" }]}
    >
      <div className="mx-auto max-w-4xl space-y-8 pb-12">
        <Card className="p-6 sm:p-8 bg-green-50/40 dark:bg-green-950/20 border-green-200/60 dark:border-green-800/40">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-green-100 p-2.5 text-green-800 dark:bg-green-900/50 dark:text-green-300 shrink-0">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">Angajamentul nostru GDPR</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                În conformitate cu Regulamentul (UE) 2016/679 al Parlamentului European și al Consiliului (GDPR) și legislația națională aplicabilă, Liceul Teoretic „Ion Cantacuzino” din Pitești prelucrează datele cu caracter personal în condiții de legalitate, echitate, transparență și maximă securitate.
              </p>
            </div>
          </div>
        </Card>

        {/* 1. Operatorul de date */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <Building className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">1. Operatorul de date</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Operatorul responsabil pentru prelucrarea datelor colectate prin intermediul acestui site este:
          </p>
          <div className="rounded-xl border border-border bg-card p-4 text-sm leading-relaxed space-y-1 text-foreground">
            <p className="font-semibold">{site.name}</p>
            <p>Adresă: {site.contact.address}, cod poștal {site.contact.postalCode}</p>
            <p>Telefon: {site.contact.phone} / Fax: {site.contact.rds}</p>
            <p>Email oficial: <a href={`mailto:${site.contact.email}`} className="text-primary underline">{site.contact.email}</a></p>
          </div>
        </section>

        {/* 2. Ce date colectăm */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <FileText className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">2. Datele colectate și scopul prelucrării</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Site-ul nostru este predominant informativ. Datele cu caracter personal sunt colectate exclusiv atunci când interacționați voluntar cu instituția noastră:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-muted-foreground">
            <li>
              <strong className="text-foreground">Formularul de contact online:</strong> Numele complet, adresa de email, subiectul și conținutul mesajului dumneavoastră. Aceste date sunt utilizate exclusiv pentru a vă răspunde la întrebări, petiții, solicitări de audiențe sau clarificări legate de oferta educațională și înscrieri.
            </li>
            <li>
              <strong className="text-foreground">Jurnale tehnice de securitate:</strong> Adrese IP tranzitorii, tipul de navigator și data/ora accesării, procesate automat de server strict în scop de prevenire a incidentelor de securitate, a atacurilor cibernetice și a accesului neautorizat.
            </li>
            <li>
              <strong className="text-foreground">Absența cookie-urilor de urmărire:</strong> Site-ul public nu utilizează cookie-uri de profilare, module de marketing sau servicii terțe de urmărire a comportamentului utilizatorilor.
            </li>
          </ul>
        </section>

        {/* 3. Temeiul legal */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <Lock className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">3. Temeiul juridic al prelucrării</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Prelucrarea datelor se bazează pe:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed text-muted-foreground">
            <li>Art. 6 alin. (1) lit. (e) din GDPR – îndeplinirea unei sarcini care servește unui interes public sau care rezultă din exercitarea autorității publice cu care este învestit operatorul de învățământ preuniversitar;</li>
            <li>Art. 6 alin. (1) lit. (c) din GDPR – îndeplinirea unei obligații legale care îi revine operatorului (Legea învățământului preuniversitar nr. 198/2023, Legea nr. 544/2001 privind liberul acces la informații de interes public);</li>
            <li>Art. 6 alin. (1) lit. (a) din GDPR – consimțământul persoanei vizate, acordat la transmiterea voluntară a formularului de contact.</li>
          </ul>
        </section>

        {/* 4. Durata păstrării */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <UserCheck className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">4. Durata de păstrare a datelor</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Mesajele primite prin formularul de contact sunt păstrate doar pe durata necesară soluționării solicitării și conform termenelor stabilite de Nomenclatorul arhivistic aprobat de Arhivele Naționale pentru unitățile de învățământ preuniversitar (în mod uzual maximum 12 luni pentru petiții curente).
          </p>
        </section>

        {/* 5. Drepturile dumneavoastră */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <ShieldCheck className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">5. Drepturile dumneavoastră conform GDPR</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            În calitate de persoană vizată, beneficiați de următoarele drepturi legale:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-4 text-sm">
              <p className="font-semibold text-foreground">Dreptul de acces</p>
              <p className="mt-1 text-xs text-muted-foreground">Puteți solicita confirmarea prelucrării datelor și o copie a acestora.</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-sm">
              <p className="font-semibold text-foreground">Dreptul la rectificare</p>
              <p className="mt-1 text-xs text-muted-foreground">Puteți cere corectarea fără întârzieri nejustificate a datelor inexacte.</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-sm">
              <p className="font-semibold text-foreground">Dreptul la ștergere</p>
              <p className="mt-1 text-xs text-muted-foreground">Puteți solicita ștergerea datelor („dreptul de a fi uitat”), în limitele legii.</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-sm">
              <p className="font-semibold text-foreground">Dreptul la opoziție</p>
              <p className="mt-1 text-xs text-muted-foreground">Vă puteți opune prelucrării întemeiate pe îndeplinirea unui interes public.</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground pt-2">
            Pentru exercitarea oricăruia dintre aceste drepturi, puteți transmite o cerere scrisă la secretariatul liceului sau prin email la <a href={`mailto:${site.contact.email}`} className="text-primary underline">{site.contact.email}</a>.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            De asemenea, aveți dreptul de a depune o plângere la autoritatea națională competentă: <strong>Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP)</strong>, B-dul G-ral. Gheorghe Magheru 28-30, Sector 1, București, website: <a href="https://www.dataprotection.ro" target="_blank" rel="noreferrer" className="text-primary underline">www.dataprotection.ro</a>.
          </p>
        </section>

        {/* 6. Contact DPO */}
        <section className="space-y-3 pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-foreground">
            <Mail className="size-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">6. Întrebări și sesizări</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Pentru orice nelămuriri sau sesizări privind modul în care gestionăm confidențialitatea datelor dumneavoastră, vă rugăm să contactați secretariatul liceului la telefon <a href={`tel:${site.contact.phone.replace(/[^\d+]/g, "")}`} className="font-medium text-foreground underline">{site.contact.phone}</a> sau email <a href={`mailto:${site.contact.email}`} className="font-medium text-foreground underline">{site.contact.email}</a>.
          </p>
        </section>
      </div>
    </Layout>
  );
}
