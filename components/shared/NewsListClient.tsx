"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

import NewsFiltersForm from "@/components/shared/NewsFiltersForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRoDate } from "@/lib/date";
import { sanitizeNewsCategory, sanitizeNewsQuery } from "@/lib/news-filters";
import type { NewsArticle } from "@/lib/types";

const PAGE_SIZE = 6;

interface NewsListClientProps {
  allNews: NewsArticle[];
  categories: string[];
}

function buildPageHref(
  query: string,
  category: string,
  targetPage: number,
  categories: string[],
) {
  const next = new URLSearchParams();
  const normalizedQuery = sanitizeNewsQuery(query);
  const normalizedCategory = sanitizeNewsCategory(category, categories);

  if (normalizedQuery) {
    next.set("q", normalizedQuery);
  }

  if (normalizedCategory !== "toate") {
    next.set("category", normalizedCategory);
  }

  if (targetPage > 1) {
    next.set("page", String(targetPage));
  }

  const serialized = next.toString();
  return serialized ? `/noutati?${serialized}` : "/noutati";
}

export default function NewsListClient({ allNews, categories }: NewsListClientProps) {
  const searchParams = useSearchParams();

  const query = sanitizeNewsQuery(searchParams.get("q") ?? "");
  const category = sanitizeNewsCategory(searchParams.get("category"), categories);
  const pageParam = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const requestedPage = Number.isFinite(pageParam) ? pageParam : 1;

  const { items, totalPages, currentPage, totalItems } = useMemo(() => {
    const normalizedQuery = query.toLowerCase();

    const filtered = allNews.filter((article) => {
      const matchesQuery = normalizedQuery
        ? article.title.toLowerCase().includes(normalizedQuery) ||
          article.excerpt.toLowerCase().includes(normalizedQuery)
        : true;

      const matchesCategory = category !== "toate" ? article.category === category : true;

      return matchesQuery && matchesCategory;
    });

    const computedTotalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage = Math.min(Math.max(requestedPage, 1), computedTotalPages);
    const start = (safePage - 1) * PAGE_SIZE;

    return {
      items: filtered.slice(start, start + PAGE_SIZE),
      totalPages: computedTotalPages,
      currentPage: safePage,
      totalItems: filtered.length,
    };
  }, [allNews, category, query, requestedPage]);

  return (
    <>
      <Card className="mb-6 p-5">
        <NewsFiltersForm query={query} category={category} categories={categories} />
      </Card>

      <p className="mb-4 text-sm text-muted-foreground">Rezultate: {totalItems}</p>

      {items.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((article) => (
            <Card
              key={article.id}
              className="group h-full overflow-hidden p-0 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/15"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={article.image}
                  alt={article.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              <div className="p-5 pb-2">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <Badge variant="secondary">{article.category}</Badge>
                  <time className="text-xs text-muted-foreground">{formatRoDate(article.date)}</time>
                </div>
                <h2 className="line-clamp-2 text-xl font-semibold">{article.title}</h2>
              </div>
              <div className="px-5 pb-2">
                <p className="line-clamp-3 text-sm text-muted-foreground">{article.excerpt}</p>
              </div>
              <div className="px-5 pb-5 pt-2">
                <Link
                  href={`/noutati/${article.slug}`}
                  className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-600 dark:text-emerald-300"
                >
                  Citeste articolul
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <h2 className="text-lg font-semibold">Nu exista rezultate pentru filtrul selectat</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Incearca alt termen de cautare sau selecteaza alta categorie.
          </p>
        </Card>
      )}

      {totalPages > 1 ? (
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {currentPage > 1 ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={buildPageHref(query, category, currentPage - 1, categories)}>
                Anterior
              </Link>
            </Button>
          ) : null}

          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
            <Button
              key={pageNumber}
              asChild
              size="sm"
              variant={pageNumber === currentPage ? "default" : "outline"}
            >
              <Link href={buildPageHref(query, category, pageNumber, categories)}>
                {pageNumber}
              </Link>
            </Button>
          ))}

          {currentPage < totalPages ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={buildPageHref(query, category, currentPage + 1, categories)}>
                Urmator
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
