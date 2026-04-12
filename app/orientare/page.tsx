import type { Metadata } from "next";
import Link from "next/link";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getSettingsData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Orientare",
  description: "Servicii de orientare școlară și profesională pentru elevi.",
};

export default function OrientarePage() {
  const settingsData = getSettingsData();
  const siteConfig = settingsData.site;

  return (
    <Layout
      title="Orientare școlară"
      description="Sprijin pentru alegerea traseului educațional și profesional potrivit."
      breadcrumbs={[{ label: "Orientare" }]}
    >
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <h2 className="text-lg font-semibold">Servicii disponibile</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>• Consiliere vocațională individuală</li>
            <li>• Ateliere de autocunoaștere și dezvoltare personală</li>
            <li>• Informare privind admiterea în învățământ superior</li>
            <li>• Sesiuni pentru părinți privind susținerea parcursului elevului</li>
          </ul>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold">Platforma externa OSP</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Accesează resursele online pentru orientare școlară și profesională.
          </p>
          <Link
            href={siteConfig.social.orientare}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-sm font-semibold text-emerald-700 dark:text-emerald-300"
          >
            Deschide platforma
          </Link>
        </Card>
      </div>
    </Layout>
  );
}
