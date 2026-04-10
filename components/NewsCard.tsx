import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRoDate } from "@/lib/date";
import type { NewsArticle } from "@/lib/types";

interface NewsCardProps {
  article: NewsArticle;
}

export default function NewsCard({ article }: NewsCardProps) {
  return (
    <Card className="group h-full overflow-hidden p-0 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/15">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={article.image}
          alt={article.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>
      <CardHeader className="p-5 pb-2">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Badge variant="secondary">{article.category}</Badge>
          <time className="text-xs text-muted-foreground">{formatRoDate(article.date)}</time>
        </div>
        <CardTitle className="line-clamp-2 text-xl">{article.title}</CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-2">
        <p className="line-clamp-3 text-sm text-muted-foreground">{article.excerpt}</p>
      </CardContent>
      <CardFooter className="px-5 pb-5 pt-2">
        <Link
          href={`/noutati/${article.slug}`}
          className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-600 dark:text-emerald-300"
        >
          Citeste articolul
        </Link>
      </CardFooter>
    </Card>
  );
}
