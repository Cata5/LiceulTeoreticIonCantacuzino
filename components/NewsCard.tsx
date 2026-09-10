import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRoDate } from "@/lib/date";
import type { NewsArticle } from "@/lib/types";

interface NewsCardProps {
  article: NewsArticle;
}

export default function NewsCard({ article }: NewsCardProps) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden p-0 transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-muted">
        {article.image ? (
          <Image
            src={article.image}
            alt={article.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Liceul Teoretic „Ion Cantacuzino”
            </span>
          </div>
        )}
      </div>

      <CardHeader className="gap-3 p-5 pb-2">
        <div className="flex items-center gap-2 text-xs">
          <Badge>{article.category}</Badge>
          <time className="text-muted-foreground">{formatRoDate(article.date)}</time>
        </div>
        <CardTitle className="line-clamp-2 text-xl tracking-tight">
          {article.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="px-5 pb-3">
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {article.excerpt}
        </p>
      </CardContent>

      <CardFooter className="mt-auto border-t border-border px-5 pb-5 pt-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/noutati/${article.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-dark"
        >
          Citește articolul
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
        {Boolean(article.sourceUrl && article.sourceUrl.trim() && article.sourceUrl.trim() !== "#") && (
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Sursă externă
            <ArrowUpRight className="size-3.5" />
          </a>
        )}
      </CardFooter>
    </Card>
  );
}
