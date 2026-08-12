import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass, ListChecks } from "lucide-react";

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
        <Card className="p-6 transition duration-300 hover:border-green-700/40">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-12 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
              <ListChecks className="size-6" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-foreground">Servicii disponibile</h2>
          </div>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            <li>• Consiliere vocațională individuală</li>
            <li>• Ateliere de autocunoaștere și dezvoltare personală</li>
            <li>• Informare privind admiterea în învățământ superior</li>
            <li>• Sesiuni pentru părinți privind susținerea parcursului elevului</li>
          </ul>
        </Card>

        <Card className="group flex h-full flex-col p-6 transition duration-300 hover:-translate-y-0.5 hover:border-green-700/40 hover:shadow-green-700/10">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-12 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
              <Compass className="size-6" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-foreground">Platforma OSP</h2>
          </div>
          <p className="mt-3 flex-1 text-sm text-muted-foreground">
            Accesează resursele online pentru orientare școlară și profesională.
          </p>
          <Link
            href={siteConfig.social.orientare}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 transition-colors hover:text-green-700 dark:text-green-500 dark:hover:text-green-200"
          >
            Deschide platforma
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </Card>
      </div>
    </Layout>
  );
}
