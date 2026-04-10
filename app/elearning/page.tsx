import type { Metadata } from "next";
import Link from "next/link";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "E-learning",
  description: "Acces rapid catre platformele educationale Moodle si Cisco.",
};

const links = [
  {
    title: "Moodle Cantacuzino",
    href: siteConfig.social.moodle,
    description: "Platforma de cursuri, teme, resurse si evaluari online.",
  },
  {
    title: "Cisco Networking Academy",
    href: siteConfig.social.cisco,
    description: "Cursuri si certificari IT pentru elevii interesati de tehnologie.",
  },
];

export default function ElearningPage() {
  return (
    <Layout
      title="E-learning"
      description="Invatare hibrida si acces la resurse digitale moderne."
      breadcrumbs={[{ label: "E-learning" }]}
    >
      <div className="grid gap-5 md:grid-cols-2">
        {links.map((item) => (
          <Card key={item.title} className="p-6">
            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
            <Link
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block text-sm font-semibold text-emerald-700 dark:text-emerald-300"
            >
              Acceseaza platforma
            </Link>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
