/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs";
import SectionWrapper from "@/components/SectionWrapper";
import type { HeroType } from "@/lib/types";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface StandardPageLayoutProps {
  title: string;
  description?: string;
  badge?: string;
  heroType?: HeroType;
  heroImage?: string;
  breadcrumbs?: BreadcrumbItem[];
  containerSize?: "default" | "wide" | "narrow";
  children: ReactNode;
}

export default function StandardPageLayout({
  title,
  description,
  badge,
  heroType = "standard",
  heroImage,
  breadcrumbs,
  containerSize = "default",
  children,
}: StandardPageLayoutProps) {
  const containerMaxWidth =
    containerSize === "wide"
      ? "max-w-7xl"
      : containerSize === "narrow"
      ? "max-w-4xl"
      : "max-w-6xl";

  const resolvedBreadcrumbs = breadcrumbs && breadcrumbs.length > 0
    ? breadcrumbs
    : [{ label: title }];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 1. HERO SECTION VARIANTS */}
      {heroType === "banner" && (
        <div className="relative overflow-hidden border-b border-border bg-slate-950 py-16 text-white sm:py-24">
          {heroImage ? (
            <div className="absolute inset-0 z-0">
              <img
                src={heroImage}
                alt={title}
                className="h-full w-full object-cover object-center opacity-25 filter blur-[1px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />
            </div>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/30 via-slate-950 to-slate-950" />
          )}

          <div className={`relative z-10 mx-auto px-4 sm:px-6 lg:px-8 ${containerMaxWidth}`}>
            <div className="mb-6 opacity-85">
              <Breadcrumbs items={resolvedBreadcrumbs} />
            </div>

            {badge && (
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary-foreground backdrop-blur-sm">
                <Sparkles className="size-3.5" />
                {badge}
              </span>
            )}

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl max-w-4xl leading-tight">
              {title}
            </h1>

            {description && (
              <p className="mt-4 max-w-3xl text-base text-slate-300 sm:text-xl font-normal leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>
      )}

      {heroType === "split" && (
        <div className="border-b border-border bg-muted/20 py-12 sm:py-16">
          <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${containerMaxWidth}`}>
            <div className="mb-6">
              <Breadcrumbs items={resolvedBreadcrumbs} />
            </div>

            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className={heroImage ? "lg:col-span-7" : "lg:col-span-12"}>
                {badge && (
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                    <Sparkles className="size-3" />
                    {badge}
                  </span>
                )}
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                  {title}
                </h1>
                {description && (
                  <p className="mt-4 text-base text-muted-foreground sm:text-lg leading-relaxed">
                    {description}
                  </p>
                )}
              </div>

              {heroImage && (
                <div className="lg:col-span-5">
                  <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-lg ring-1 ring-black/5 aspect-[16/10] sm:aspect-[4/3]">
                    <img
                      src={heroImage}
                      alt={title}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {heroType === "minimal" && (
        <div className="border-b border-border/60 py-8 sm:py-10">
          <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${containerMaxWidth}`}>
            <div className="mb-4">
              <Breadcrumbs items={resolvedBreadcrumbs} />
            </div>
            <div className="border-l-4 border-primary pl-4 sm:pl-5">
              {badge && (
                <div className="mb-1 text-xs font-semibold tracking-wider uppercase text-primary">
                  {badge}
                </div>
              )}
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                {title}
              </h1>
              {description && (
                <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                  {description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {heroType === "standard" && (
        <div className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/5 via-background to-background py-10 sm:py-14">
          <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${containerMaxWidth}`}>
            <div className="mb-6">
              <Breadcrumbs items={resolvedBreadcrumbs} />
            </div>

            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-3xl">
                {badge && (
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {badge}
                  </span>
                )}
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                  {title}
                </h1>
                {description && (
                  <p className="mt-3 text-base text-muted-foreground sm:text-lg leading-relaxed">
                    {description}
                  </p>
                )}
              </div>

              {heroImage && (
                <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm sm:h-52 sm:w-72 md:h-48 md:w-64">
                  <img
                    src={heroImage}
                    alt={title}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. BODY / MODULAR CONTENT */}
      <main className={`mx-auto px-4 py-10 sm:px-6 sm:py-14 lg:px-8 ${containerMaxWidth}`}>
        {children}
      </main>

      {/* 3. FOOTER NAVIGATION HINT */}
      <div className={`mx-auto px-4 pb-12 sm:px-6 lg:px-8 ${containerMaxWidth}`}>
        <div className="flex items-center justify-between border-t border-border pt-6 text-sm text-muted-foreground">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-medium transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Înapoi la pagina principală
          </Link>
          <span className="text-xs">Liceul Teoretic „Ion Cantacuzino” Pitești</span>
        </div>
      </div>
    </div>
  );
}
