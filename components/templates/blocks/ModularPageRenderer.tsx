/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Info,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  BookOpen,
  Award,
  Users,
  Calendar,
  Layers,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Building,
} from "lucide-react";

import type {
  PageBlock,
  TextBlockData,
  CalloutBlockData,
  CardsGridBlockData,
  AccordionBlockData,
  SplitMediaBlockData,
  DocumentsBlockData,
  CtaBlockData,
} from "@/lib/types";

// Dynamic Icon resolver for cards
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  book: BookOpen,
  award: Award,
  users: Users,
  calendar: Calendar,
  layers: Layers,
  sparkles: Sparkles,
  shield: ShieldCheck,
  graduation: GraduationCap,
  briefcase: Briefcase,
  building: Building,
  file: FileText,
  info: Info,
};

export default function ModularPageRenderer({ blocks }: { blocks: PageBlock[] }) {
  if (!blocks || blocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-12 sm:space-y-16">
      {blocks.map((block) => (
        <section key={block.id} className="relative">
          {renderBlock(block)}
        </section>
      ))}
    </div>
  );
}

function renderBlock(block: PageBlock) {
  switch (block.type) {
    case "text":
      return <TextBlock data={block.data} />;
    case "callout":
      return <CalloutBlock data={block.data} />;
    case "cards_grid":
      return <CardsGridBlock data={block.data} />;
    case "accordion":
      return <AccordionBlock data={block.data} />;
    case "split_media":
      return <SplitMediaBlock data={block.data} />;
    case "documents":
      return <DocumentsBlock data={block.data} />;
    case "cta":
      return <CtaBlock data={block.data} />;
    default:
      return null;
  }
}

/* 1. TEXT BLOCK */
function TextBlock({ data }: { data: TextBlockData }) {
  const isCentered = data.align === "center";

  return (
    <div className={`max-w-4xl ${isCentered ? "mx-auto text-center" : ""}`}>
      {data.title && (
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mb-3">
          {data.title}
        </h2>
      )}
      {data.subtitle && (
        <p className="text-base font-medium text-primary mb-4">{data.subtitle}</p>
      )}
      <div className="prose prose-slate dark:prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-line text-base sm:text-lg">
        {data.content}
      </div>
    </div>
  );
}

/* 2. CALLOUT BLOCK */
function CalloutBlock({ data }: { data: CalloutBlockData }) {
  const variant = data.variant || data.type || "info";

  const config = {
    info: {
      bg: "bg-blue-50/60 dark:bg-blue-950/30",
      border: "border-blue-200 dark:border-blue-800",
      text: "text-blue-900 dark:text-blue-200",
      titleColor: "text-blue-950 dark:text-blue-100",
      icon: Info,
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    warning: {
      bg: "bg-amber-50/60 dark:bg-amber-950/30",
      border: "border-amber-200 dark:border-amber-800",
      text: "text-amber-900 dark:text-amber-200",
      titleColor: "text-amber-950 dark:text-amber-100",
      icon: AlertTriangle,
      iconColor: "text-amber-600 dark:text-amber-400",
    },
    success: {
      bg: "bg-emerald-50/60 dark:bg-emerald-950/30",
      border: "border-emerald-200 dark:border-emerald-800",
      text: "text-emerald-900 dark:text-emerald-200",
      titleColor: "text-emerald-950 dark:text-emerald-100",
      icon: CheckCircle2,
      iconColor: "text-emerald-600 dark:text-emerald-400",
    },
    tip: {
      bg: "bg-indigo-50/60 dark:bg-indigo-950/30",
      border: "border-indigo-200 dark:border-indigo-800",
      text: "text-indigo-900 dark:text-indigo-200",
      titleColor: "text-indigo-950 dark:text-indigo-100",
      icon: Lightbulb,
      iconColor: "text-indigo-600 dark:text-indigo-400",
    },
  }[variant] || {
    bg: "bg-muted/40",
    border: "border-border",
    text: "text-foreground",
    titleColor: "text-foreground",
    icon: Info,
    iconColor: "text-primary",
  };

  const IconComponent = config.icon;

  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 shadow-sm ${config.bg} ${config.border} flex items-start gap-4`}
    >
      <div className="shrink-0 mt-0.5">
        <IconComponent className={`size-5 sm:size-6 ${config.iconColor}`} />
      </div>
      <div className="flex-1">
        {data.title && (
          <h4 className={`text-base font-bold sm:text-lg mb-1.5 ${config.titleColor}`}>
            {data.title}
          </h4>
        )}
        <p className={`text-sm sm:text-base leading-relaxed ${config.text}`}>
          {data.message}
        </p>
      </div>
    </div>
  );
}

/* 3. CARDS GRID BLOCK */
function CardsGridBlock({ data }: { data: CardsGridBlockData }) {
  const colClass =
    data.columns === 2
      ? "sm:grid-cols-2"
      : data.columns === 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div>
      {(data.title || data.subtitle) && (
        <div className="mb-8">
          {data.title && (
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {data.title}
            </h2>
          )}
          {data.subtitle && (
            <p className="mt-2 text-base text-muted-foreground">{data.subtitle}</p>
          )}
        </div>
      )}

      <div className={`grid gap-6 ${colClass}`}>
        {(data.cards || []).map((card) => {
          const Icon = card.icon && ICON_MAP[card.icon.toLowerCase()] ? ICON_MAP[card.icon.toLowerCase()] : Sparkles;
          const link = card.linkUrl || card.link;

          return (
            <div
              key={card.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="size-5" />
                  </div>
                  {card.tag && (
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                      {card.tag}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold tracking-tight text-card-foreground group-hover:text-primary transition-colors">
                  {card.title}
                </h3>

                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {card.description}
                </p>
              </div>

              {link && (
                <div className="mt-6 pt-4 border-t border-border/50">
                  <Link
                    href={link}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    {card.linkText || "Află mai multe"}
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 4. ACCORDION BLOCK */
function AccordionBlock({ data }: { data: AccordionBlockData }) {
  const items = data.items || [];
  const [openId, setOpenId] = useState<string | null>(
    items[0]?.id || null
  );

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {(data.title || data.subtitle) && (
        <div className="mb-8 text-center">
          {data.title && (
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {data.title}
            </h2>
          )}
          {data.subtitle && (
            <p className="mt-2 text-base text-muted-foreground">{data.subtitle}</p>
          )}
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => {
          const isOpen = openId === item.id;
          const question = item.question || item.title || "";
          const answer = item.answer || item.content || "";

          return (
            <div
              key={item.id}
              className={`rounded-xl border transition-all duration-200 ${
                isOpen
                  ? "border-primary/40 bg-card shadow-sm"
                  : "border-border bg-card/60 hover:border-border/80 hover:bg-card"
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-medium"
                aria-expanded={isOpen}
              >
                <span className="text-base font-bold sm:text-lg text-card-foreground">
                  {question}
                </span>
                <ChevronDown
                  className={`size-5 shrink-0 text-muted-foreground transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-border/40 px-5 pb-5 pt-3 text-sm text-muted-foreground sm:text-base leading-relaxed whitespace-pre-line">
                  {answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 5. SPLIT MEDIA BLOCK */
function SplitMediaBlock({ data }: { data: SplitMediaBlockData }) {
  const isMediaRight = data.mediaPosition !== "left";
  const img = data.imageUrl || data.mediaUrl || "";
  const alt = data.imageAlt || data.mediaAlt || data.title;
  const link = data.linkUrl || data.buttonLink;
  const linkLabel = data.linkText || data.buttonText || "Află detalii";

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      {/* Content Column */}
      <div
        className={`lg:col-span-7 ${
          isMediaRight ? "lg:order-1" : "lg:order-2"
        }`}
      >
        {data.badge && (
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {data.badge}
          </span>
        )}
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
          {data.title}
        </h2>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg leading-relaxed">
          {data.description}
        </p>

        {data.bullets && data.bullets.length > 0 && (
          <ul className="mt-6 space-y-2.5">
            {data.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-foreground">
                <CheckCircle2 className="size-5 shrink-0 text-primary mt-0.5" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        )}

        {link && (
          <div className="mt-8">
            <Link
              href={link}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow transition-colors hover:bg-primary/90"
            >
              {linkLabel}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Media Column */}
      {img && (
        <div
          className={`lg:col-span-5 ${
            isMediaRight ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-md aspect-[4/3]">
            <img
              src={img}
              alt={alt}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* 6. DOCUMENTS BLOCK */
function DocumentsBlock({ data }: { data: DocumentsBlockData }) {
  const docs = data.documents || [];

  return (
    <div>
      {(data.title || data.subtitle) && (
        <div className="mb-6">
          {data.title && (
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {data.title}
            </h2>
          )}
          {data.subtitle && (
            <p className="mt-2 text-base text-muted-foreground">{data.subtitle}</p>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
          >
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="size-5" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground text-sm sm:text-base leading-snug">
                  {doc.title}
                </h4>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {doc.fileType && (
                    <span className="font-semibold uppercase tracking-wider text-primary">
                      {doc.fileType}
                    </span>
                  )}
                  {doc.fileSize && <span>• {doc.fileSize}</span>}
                  {doc.date && <span>• {doc.date}</span>}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border/40">
              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Download className="size-3.5" />
                Descarcă / Vizualizează
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 7. CTA BLOCK */
function CtaBlock({ data }: { data: CtaBlockData }) {
  const primaryUrl = data.primaryButtonUrl || data.primaryButtonLink || "#";
  const secondaryUrl = data.secondaryButtonUrl || data.secondaryButtonLink;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-background p-8 sm:p-12 text-center">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl text-foreground">
          {data.title}
        </h2>
        {data.description && (
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            {data.description}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href={primaryUrl}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-colors hover:bg-primary/90"
          >
            {data.primaryButtonText}
            <ArrowRight className="size-4" />
          </Link>

          {data.secondaryButtonText && secondaryUrl && (
            <Link
              href={secondaryUrl}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
            >
              {data.secondaryButtonText}
              <ExternalLink className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
