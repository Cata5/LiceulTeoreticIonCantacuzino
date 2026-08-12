import type { Metadata } from "next";
import { Mail, MapPin, Phone, PhoneCall } from "lucide-react";

import Layout from "@/components/Layout";
import ContactMessageForm from "@/components/shared/ContactMessageForm";
import { Card } from "@/components/ui/card";
import { getPagesData, getSettingsData } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const pagesData = getPagesData();
  return {
    title: pagesData.contact.title,
    description: pagesData.contact.description,
  };
}

export default function ContactPage() {
  const pagesData = getPagesData();
  const settingsData = getSettingsData();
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
      </div>
    </Layout>
  );
}
