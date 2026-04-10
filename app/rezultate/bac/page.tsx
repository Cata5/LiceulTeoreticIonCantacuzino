import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getBacResults } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rezultate BAC",
  description: "Statistici rezultate BAC pe ultimii ani.",
};

export default function RezultateBacPage() {
  const bacResults = getBacResults();

  return (
    <Layout
      title="Rezultate BAC"
      description="Evolutia promovabilitatii la examenul de bacalaureat."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "BAC" },
      ]}
    >
      <Card className="overflow-hidden p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-accent/70">
            <tr>
              <th className="px-4 py-3">An</th>
              <th className="px-4 py-3">Promovabilitate liceu</th>
              <th className="px-4 py-3">Media judeteana</th>
              <th className="px-4 py-3">Detalii</th>
            </tr>
          </thead>
          <tbody>
            {bacResults.map((item) => (
              <tr key={item.year} className="border-t border-border">
                <td className="px-4 py-3 font-semibold">{item.year}</td>
                <td className="px-4 py-3">{item.promoted}</td>
                <td className="px-4 py-3">{item.countyAverage}</td>
                <td className="px-4 py-3 text-muted-foreground">{item.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Layout>
  );
}
