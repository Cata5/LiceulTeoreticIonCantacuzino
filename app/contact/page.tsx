import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, PhoneCall } from "lucide-react";

import Layout from "@/components/Layout";
import FaqAccordion from "@/components/FaqAccordion";
import ContactMessageForm from "@/components/shared/ContactMessageForm";
import { Card } from "@/components/ui/card";
import { getAllFaqs, getPagesData, getSettingsData } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const pagesData = getPagesData();
  return {
    title: pagesData.contact.title,
    description: pagesData.contact.description,
    alternates: {
      canonical: "/contact",
    },
  };
}

export default function ContactPage() {
  const pagesData = getPagesData();
  const settingsData = getSettingsData();
  const faqs = getAllFaqs();
  const siteConfig = settingsData.site;
  const mapsHref = "https://www.google.com/maps/place/Ion+Cantacuzino+Theoretical+High+School/@44.8707775,24.8420988,17z/data=!3m1!4b1!4m6!3m5!1s0x40b2bb9f67a51027:0xa10ee536dcca1535!8m2!3d44.8707775!4d24.8446791!16s%2Fg%2F11c1xdr4hn?entry=ttu&g_ep=EgoyMDI2MDQwOC4wIKXMDSoASAFQAw%3D%3D";
  const phoneHref = `tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`;
  const rdsHref = `tel:${siteConfig.contact.rds.replace(/[^\d+]/g, "")}`;
  const emailHref = `mailto:${siteConfig.contact.email}`;

  return (
    <Layout
      title={pagesData.contact.title}
      description={pagesData.contact.description}
      breadcrumbs={[{ label: "Contact" }]}
    >
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="flex flex-col p-8">
          <h2 className="text-xl font-bold tracking-tight">Date de contact</h2>
          <div className="mt-6 flex-1 space-y-3">
            <div className="flex items-start gap-4 rounded-2xl border border-border bg-background/60 p-4 transition duration-300 hover:border-green-700/40 dark:border-border">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <MapPin className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Adresă</p>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-0.5 block text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline"
                >
                  {siteConfig.contact.address}
                  <span className="block">Cod poștal: {siteConfig.contact.postalCode}</span>
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-border bg-background/60 p-4 transition duration-300 hover:border-green-700/40 dark:border-border">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <Clock className="size-5" />
              </span>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Program de lucru</p>
                <p className="text-sm font-medium text-foreground">
                  Secretariat: {siteConfig.contact.scheduleSecretariat || "Luni – Vineri: 08:00 – 16:00"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Relații cu publicul: {siteConfig.contact.schedulePublic || "Luni – Joi: 10:00 – 14:00 (Acte & adeverințe)"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Audiențe: {siteConfig.contact.scheduleAudiente || "Marți & Joi: 11:00 – 13:00"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-border bg-background/60 p-4 transition duration-300 hover:border-green-700/40 dark:border-border">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <Phone className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Telefon / Fax</p>
                <a
                  href={phoneHref}
                  className="mt-0.5 block text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline"
                >
                  {siteConfig.contact.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-border bg-background/60 p-4 transition duration-300 hover:border-green-700/40 dark:border-border">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <PhoneCall className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">RDS</p>
                <a
                  href={rdsHref}
                  className="mt-0.5 block text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline"
                >
                  {siteConfig.contact.rds}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-border bg-background/60 p-4 transition duration-300 hover:border-green-700/40 dark:border-border">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <Mail className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</p>
                <a
                  href={emailHref}
                  className="mt-0.5 block text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-8">
          <h2 className="text-xl font-bold tracking-tight">Trimite-ne un mesaj</h2>
          <ContactMessageForm />
        </Card>

        <div className="pt-6">
          <FaqAccordion faqs={faqs} />
        </div>
      </div>
    </Layout>
  );
}
