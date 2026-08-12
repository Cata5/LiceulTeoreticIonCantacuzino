import type { Metadata } from "next";
import { Award } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getAdmitereResults } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rezultate admitere",
  description: "Medii și statistici pentru admiterea la liceu.",
};

export default function RezultateAdmiterePage() {
  const admitereResults = getAdmitereResults();

  return (
    <Layout
      title="Rezultate admitere"
      description="Evoluția mediilor de admitere pentru specializările liceului."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "Admitere" },
      ]}
    >
      {admitereResults.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {admitereResults.map((item) => (
            <Card
              key={item.year}
              className="relative overflow-hidden p-6 transition duration-300 hover:-translate-y-0.5 hover:border-green-700/40 hover:shadow-green-700/10"
            >
              <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-green-700/70 to-transparent" />
              <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                Anul {item.year}
              </p>
              <p className="mt-3 text-4xl font-extrabold tabular-nums tracking-tight text-green-900 dark:text-green-600">
                {item.promoted}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Media județeană:{" "}
                <span className="font-semibold text-foreground">{item.countyAverage}</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{item.details}</p>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Award}
          title="Rezultatele admiterii vor fi publicate"
          description="Mediile de admitere din sesiunile recente vor fi afișate aici după validarea de către conducerea unității."
        />
      )}
    </Layout>
  );
}
