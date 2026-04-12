import type { Metadata } from "next";
import Link from "next/link";

import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getDocuments } from "@/lib/content";

export const metadata: Metadata = {
  title: "Documente",
  description: "Documente utile pentru elevi, părinți și cadre didactice.",
};

export default function DocumentePage() {
  const documents = getDocuments();

  return (
    <Layout
      title="Documente"
      description="Regulamente, formulare și materiale administrative utile."
      breadcrumbs={[{ label: "Documente" }]}
    >
      <div className="space-y-3">
        {documents.map((doc) => (
          <Card key={doc.title} className="flex items-center justify-between gap-4 p-4">
            <div>
              <h2 className="text-base font-semibold">{doc.title}</h2>
              <p className="text-sm text-muted-foreground">Document oficial al unității.</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline">{doc.type}</Badge>
              {doc.href && doc.href !== "#" ? (
                <Link
                  href={doc.href}
                  className="text-sm font-semibold text-emerald-700 dark:text-emerald-300"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Descarcă
                </Link>
              ) : (
                <span className="text-sm font-semibold text-muted-foreground opacity-50 cursor-not-allowed">
                  Nespecificat
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
