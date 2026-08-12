import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownToLine, FileText } from "lucide-react";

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
          <Card
            key={doc.title}
            className="group flex items-center justify-between gap-4 p-4 transition duration-300 hover:border-green-700/40"
          >
            <div className="flex items-center gap-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-900 dark:bg-green-700/10 dark:text-green-600">
                <FileText className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">{doc.title}</h2>
                <p className="text-sm text-muted-foreground">Document oficial al unității.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline">{doc.type}</Badge>
              {doc.href && doc.href !== "#" ? (
                <Link
                  href={doc.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-900 transition-colors hover:text-green-700 dark:text-green-500 dark:hover:text-green-200"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Descarcă
                  <ArrowDownToLine className="size-4" />
                </Link>
              ) : (
                <span
                  className="cursor-not-allowed text-sm font-medium text-muted-foreground"
                  title="Documentul nu este încă disponibil online"
                >
                  Disponibil în curând
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
