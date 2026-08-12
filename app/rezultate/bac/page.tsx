import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";

import EmptyState from "@/components/EmptyState";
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
      description="Evoluția promovabilității la examenul de bacalaureat."
      breadcrumbs={[
        { label: "Rezultate", href: "/rezultate" },
        { label: "BAC" },
      ]}
    >
      {bacResults.length > 0 ? (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-green-700/10">
                <tr>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    An
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Promovabilitate liceu
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Media județeană
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Detalii
                  </th>
                </tr>
              </thead>
              <tbody>
                {bacResults.map((item) => (
                  <tr
                    key={item.year}
                    className="border-t border-border transition-colors hover:bg-green-700/5"
                  >
                    <td className="px-5 py-4 font-bold tabular-nums text-foreground">{item.year}</td>
                    <td className="px-5 py-4 font-semibold tabular-nums text-green-900 dark:text-green-600">
                      {item.promoted}
                    </td>
                    <td className="px-5 py-4 tabular-nums">{item.countyAverage}</td>
                    <td className="px-5 py-4 text-muted-foreground">{item.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState
          icon={GraduationCap}
          title="Rezultatele BAC vor fi publicate"
          description="Statisticile oficiale privind promovabilitatea la examenul de bacalaureat vor fi afișate aici după validarea de către conducerea unității."
        />
      )}
    </Layout>
  );
}
