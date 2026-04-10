import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getAdmitereResults } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rezultate admitere",
  description: "Medii si statistici pentru admiterea la liceu.",
};

export default function RezultateAdmiterePage() {
  const admitereResults = getAdmitereResults();

  return (
    <Layout
      title="Rezultate admitere"
      description="Evolutia mediilor de admitere pentru specializarile liceului."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "Admitere" },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {admitereResults.map((item) => (
          <Card key={item.year} className="p-5">
            <p className="text-sm text-muted-foreground">Anul {item.year}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight">{item.promoted}</p>
            <p className="mt-2 text-sm text-muted-foreground">Media judeteana: {item.countyAverage}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.details}</p>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
