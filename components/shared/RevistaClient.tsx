"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

import { Card } from "@/components/ui/card";
import type { MagazineIssue } from "@/lib/types";

interface RevistaClientProps {
  magazineIssues: MagazineIssue[];
}

export default function RevistaClient({ magazineIssues }: RevistaClientProps) {
  const searchParams = useSearchParams();

  const selected = useMemo(() => {
    const issueId = searchParams.get("issue") ?? "";
    return magazineIssues.find((item) => item.id === issueId) ?? magazineIssues[0];
  }, [magazineIssues, searchParams]);

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-4">
        {magazineIssues.map((issue) => (
          <Card key={issue.id} className="overflow-hidden p-0">
            <div className="relative h-44">
              <Image
                src={issue.cover}
                alt={issue.title}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <div className="p-4">
              <h2 className="text-base font-semibold">{issue.title}</h2>
              <div className="mt-3 flex items-center gap-4">
                <Link
                  href={`/revista?issue=${issue.id}`}
                  className="text-sm font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  Vizualizeaza
                </Link>
                {issue.pdfUrl && issue.pdfUrl !== "#" ? (
                  <Link
                    href={issue.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    Deschide PDF
                  </Link>
                ) : (
                  <span className="text-sm text-muted-foreground opacity-50 cursor-not-allowed">
                    Fără PDF
                  </span>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-border p-4">
          <h2 className="text-base font-semibold">Viewer PDF</h2>
          <p className="text-sm text-muted-foreground">{selected.title}</p>
        </div>
        {selected.pdfUrl && selected.pdfUrl !== "#" ? (
          <iframe src={selected.pdfUrl} className="h-[620px] w-full" title={selected.title} />
        ) : (
          <div className="flex h-[620px] w-full items-center justify-center bg-muted/20 text-muted-foreground">
            Nu este disponibil niciun PDF pentru această ediție.
          </div>
        )}
      </Card>
    </div>
  );
}
