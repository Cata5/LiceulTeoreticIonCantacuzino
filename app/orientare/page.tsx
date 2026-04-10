import type { Metadata } from "next";
import Link from "next/link";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Orientare",
  description: "Servicii de orientare scolara si profesionala pentru elevi.",
};

export default function OrientarePage() {
  return (
    <Layout
      title="Orientare scolara"
      description="Sprijin pentru alegerea traseului educational si profesional potrivit."
      breadcrumbs={[{ label: "Orientare" }]}
    >
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <h2 className="text-lg font-semibold">Servicii disponibile</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>• Consiliere vocationala individuala</li>
            <li>• Ateliere de autocunoastere si dezvoltare personala</li>
            <li>• Informare privind admiterea in invatamant superior</li>
            <li>• Sesiuni pentru parinti privind sustinerea parcursului elevului</li>
          </ul>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold">Platforma externa OSP</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Acceseaza resursele online pentru orientare scolara si profesionala.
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
