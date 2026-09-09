import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, Home, Mail, Phone } from "lucide-react";

import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getSettingsData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Mesaj Trimis cu Succes | Liceul Teoretic Ion Cantacuzino",
  description:
    "Vă mulțumim pentru mesaj. Solicitarea dumneavoastră a fost înregistrată la secretariatul Liceului Teoretic „Ion Cantacuzino” Pitești.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function ContactMultumimPage() {
  const settings = getSettingsData();
  const { site } = settings;

  return (
    <Layout
      title="Mesaj trimis cu succes"
      description="Vă mulțumim pentru interesul acordat liceului nostru."
      breadcrumbs={[
        { label: "Contact", href: "/contact" },
        { label: "Confirmare trimitere" },
      ]}
    >
      <div className="mx-auto max-w-2xl py-6">
        <Card className="p-8 text-center sm:p-12 shadow-sm border-green-200/60 dark:border-green-800/40 bg-card">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-400 mb-6 ring-8 ring-green-50 dark:ring-green-950/20">
            <CheckCircle2 className="size-8" />
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Mesajul dumneavoastră a fost transmis!
          </h2>

          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Solicitarea a fost direcționată către secretariatul Liceului Teoretic „Ion Cantacuzino”. Vă vom răspunde pe adresa de email furnizată în cel mai scurt timp posibil.
          </p>

          <div className="mt-8 rounded-2xl border border-border bg-muted/40 p-5 text-left text-sm space-y-3">
            <div className="flex items-center gap-3 text-foreground font-medium">
              <Clock className="size-4 text-primary shrink-0" />
              <span>Timp estimat de răspuns: 24–48 de ore lucrătoare</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pl-7">
              Pentru urgențe sau solicitări legate de eliberarea urgentă a foilor matricole și a adeverințelor de studii, vă rugăm să apelați direct secretariatul școlii.
            </p>
            <div className="pt-2 pl-7 flex flex-wrap items-center gap-4 text-xs font-semibold">
              <a
                href={`tel:${site.contact.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-1.5 text-primary hover:underline"
              >
                <Phone className="size-3.5" />
                {site.contact.phone}
              </a>
              <span className="text-muted-foreground">·</span>
              <a
                href={`mailto:${site.contact.email}`}
                className="inline-flex items-center gap-1.5 text-primary hover:underline"
              >
                <Mail className="size-3.5" />
                {site.contact.email}
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="default" className="rounded-xl px-6">
              <Link href="/">
                <Home className="mr-2 size-4" />
                Înapoi la pagina principală
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl px-6">
              <Link href="/contact">
                Trimite alt mesaj
              </Link>
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
