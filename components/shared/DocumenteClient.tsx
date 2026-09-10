"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ChevronRight,
  FileText,
  Search,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { DocumentItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DocumenteClientProps {
  documents: DocumentItem[];
  categories: string[];
}

export default function DocumenteClient({
  documents,
  categories,
}: DocumenteClientProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Prepare full list of unique categories
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    categories.forEach((cat) => {
      if (cat?.trim()) set.add(cat.trim());
    });
    documents.forEach((doc) => {
      const cat = doc.category?.trim();
      if (cat) set.add(cat);
    });
    if (set.size === 0) {
      return ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"];
    }
    return Array.from(set);
  }, [categories, documents]);

  // Track expanded categories (all open by default for immediate accessibility)
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    () => new Set(allCategories)
  );

  // Auto-expand categories on search
  useEffect(() => {
    if (searchQuery.trim()) {
      setOpenCategories(new Set(allCategories));
    }
  }, [searchQuery, allCategories]);

  const toggleCategory = (catName: string) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catName)) {
        next.delete(catName);
      } else {
        next.add(catName);
      }
      return next;
    });
  };

  const expandAll = () => {
    setOpenCategories(new Set(allCategories));
  };

  const collapseAll = () => {
    setOpenCategories(new Set());
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const categorizedData = useMemo(() => {
    return allCategories.map((category) => {
      const inCategory = documents.filter(
        (doc) => (doc.category?.trim() || "Tipizate – Şabloane") === category
      );

      const matching = normalizedQuery
        ? inCategory.filter(
            (doc) =>
              doc.title.toLowerCase().includes(normalizedQuery) ||
              doc.type.toLowerCase().includes(normalizedQuery) ||
              category.toLowerCase().includes(normalizedQuery)
          )
        : inCategory;

      return {
        category,
        totalCount: inCategory.length,
        matchingItems: matching,
      };
    });
  }, [allCategories, documents, normalizedQuery]);

  const totalMatchingDocs = useMemo(() => {
    return categorizedData.reduce((acc, cat) => acc + cat.matchingItems.length, 0);
  }, [categorizedData]);

  const allExpanded = openCategories.size === allCategories.length;

  return (
    <div className="space-y-8">
      {/* Search Bar & Global Toggle */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-background/60 p-4 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between dark:bg-card/40">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Caută în documente după denumire sau tip (ex: PDF, DOCX)..."
            className="h-10 rounded-xl border-border bg-background pl-10 pr-10 text-sm shadow-inner transition focus-visible:ring-2 focus-visible:ring-primary/30 dark:bg-background/80"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              aria-label="Șterge căutarea"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="text-xs text-muted-foreground sm:hidden">
            {totalMatchingDocs} {totalMatchingDocs === 1 ? "document" : "documente"}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={allExpanded ? collapseAll : expandAll}
            className="rounded-xl text-xs font-medium"
          >
            {allExpanded ? "Restrânge toate" : "Extinde toate"}
          </Button>
        </div>
      </div>

      {/* Categories Dropdown List Styled as Sections with Left Arrow */}
      <div className="space-y-8">
        {categorizedData.map(({ category, totalCount, matchingItems }) => {
          const isOpen = openCategories.has(category);
          const hasMatches = matchingItems.length > 0;

          // If searching and this category has no matches, skip it
          if (normalizedQuery && !hasMatches) {
            return null;
          }

          return (
            <div key={category} className="space-y-3">
              {/* Category Header Button with Left Bar and Left Arrow */}
              <button
                type="button"
                onClick={() => toggleCategory(category)}
                className={cn(
                  "group flex w-full items-center gap-3.5 rounded-r-xl py-2 pl-4 pr-3 text-left transition-all duration-200 select-none",
                  "border-l-4",
                  isOpen
                    ? "border-primary bg-muted/30 dark:bg-muted/10"
                    : "border-primary/40 hover:border-primary hover:bg-muted/20"
                )}
                aria-expanded={isOpen}
              >
                {/* Arrow on the LEFT */}
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-200",
                    isOpen
                      ? "rotate-90 text-primary"
                      : "text-muted-foreground group-hover:text-primary"
                  )}
                >
                  <ChevronRight className="size-5 stroke-[2.5]" />
                </span>

                {/* Title and Badge */}
                <div className="flex flex-1 flex-wrap items-baseline gap-2.5 min-w-0">
                  <h2 className="text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-2xl">
                    {category}
                  </h2>
                  <span className="text-xs text-muted-foreground font-normal sm:text-sm">
                    ({matchingItems.length}{" "}
                    {matchingItems.length === 1 ? "document" : "documente"}
                    {normalizedQuery && matchingItems.length !== totalCount
                      ? ` din ${totalCount}`
                      : ""}
                    )
                  </span>
                </div>
              </button>

              {/* Collapsible Documents Content (Indented under the section) */}
              {isOpen ? (
                <div className="ml-3 sm:ml-4 border-l-2 border-primary/20 pl-4 sm:pl-6 pt-1 pb-2 space-y-2.5 animate-in fade-in-50 duration-200">
                  {hasMatches ? (
                    matchingItems.map((doc) => {
                      const isAvailable = doc.href && doc.href !== "#";

                      return (
                        <Card
                          key={doc.id}
                          className="group flex flex-col justify-between gap-3 rounded-xl border-border/70 bg-card/70 p-3.5 transition duration-200 hover:border-primary/50 hover:bg-card hover:shadow-sm sm:flex-row sm:items-center sm:p-4"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-green-100/80 text-green-900 dark:bg-green-700/15 dark:text-green-400">
                              <FileText className="size-4" />
                            </span>
                            <div className="min-w-0 space-y-1">
                              <h3 className="text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-base">
                                {doc.title}
                              </h3>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant="secondary"
                                  className="px-1.5 py-0 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                                >
                                  {doc.type}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  Document oficial
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                            {isAvailable ? (
                              <Link
                                href={doc.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-900 transition-colors hover:bg-green-900 hover:text-white dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-700 dark:hover:text-white"
                              >
                                Descarcă
                                <ArrowDownToLine className="size-3.5" />
                              </Link>
                            ) : (
                              <span className="inline-flex items-center rounded-lg bg-muted/60 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                Disponibil în curând
                              </span>
                            )}
                          </div>
                        </Card>
                      );
                    })
                  ) : (
                    <p className="py-2 text-xs text-muted-foreground">
                      Nu există documente în această secțiune.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          );
        })}

        {/* Empty Search Result State */}
        {totalMatchingDocs === 0 ? (
          <Card className="flex flex-col items-center justify-center gap-3 rounded-2xl border-dashed border-border p-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground">
              <FileText className="size-6" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-semibold text-foreground">
                Niciun document găsit
              </p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Nu am găsit niciun document care să conțină termenul „{searchQuery}”.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchQuery("")}
              className="mt-2 rounded-xl text-xs"
            >
              Resetează căutarea
            </Button>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
