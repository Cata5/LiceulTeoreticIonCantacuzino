import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getPagesData } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Date de contact si formular pentru mesaje.",
};

export default function ContactPage() {
  const pagesData = getPagesData();

  return (
    <Layout
      title={pagesData.contact.title}
      description={pagesData.contact.description}
      image={pagesData.contact.image}
      imageAlt={pagesData.contact.alt}
      breadcrumbs={[{ label: "Contact" }]}
    >
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <h2 className="text-lg font-semibold">Date de contact</h2>
          <div className="mt-3 space-y-2 text-sm text-muted-foreground">
            <p>{siteConfig.contact.address}</p>
            <p>Cod postal: {siteConfig.contact.postalCode}</p>
            <p>Telefon/Fax: {siteConfig.contact.phone}</p>
            <p>RDS: {siteConfig.contact.rds}</p>
            <p>Email: {siteConfig.contact.email}</p>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold">Trimite-ne un mesaj</h2>
          <form className="mt-4 space-y-3">
            <Input placeholder="Nume complet" />
            <Input placeholder="Adresa de email" type="email" />
            <Input placeholder="Subiect" />
            <textarea
              placeholder="Mesaj"
              className="min-h-32 w-full rounded-2xl border border-border bg-background/80 p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            />
            <Button type="submit">Trimite</Button>
          </form>
        </Card>
      </div>
    </Layout>
  );
}
