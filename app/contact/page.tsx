import type { Metadata } from "next";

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
          <div className="mt-6 flex-1 space-y-4 text-base text-muted-foreground">
            <p>
              <a
                href={mapsHref}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-foreground hover:underline"
              >
                {siteConfig.contact.address}
              </a>
            </p>
            <p>Cod poștal: {siteConfig.contact.postalCode}</p>
            <p>
              Telefon / Fax:{" "}
              <a href={phoneHref} className="transition-colors hover:text-foreground hover:underline">
                {siteConfig.contact.phone}
              </a>
            </p>
            <p>
              RDS:{" "}
              <a href={rdsHref} className="transition-colors hover:text-foreground hover:underline">
                {siteConfig.contact.rds}
              </a>
            </p>
            <p>
              Email:{" "}
              <a href={emailHref} className="transition-colors hover:text-foreground hover:underline">
                {siteConfig.contact.email}
              </a>
            </p>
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
