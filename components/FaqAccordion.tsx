"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { FaqItem } from "@/lib/types";

interface FaqAccordionProps {
  faqs: FaqItem[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export default function FaqAccordion({
  faqs,
  title = "Întrebări frecvente",
  subtitle = "Răspunsuri la cele mai comune întrebări adresate de elevi și părinți despre admitere, orar și viața școlară.",
  className,
}: FaqAccordionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("Toate");
  const [openIds, setOpenIds] = useState<Set<string>>(new Set([faqs[0]?.id].filter(Boolean)));

  const categories = ["Toate", ...Array.from(new Set(faqs.map((f) => f.category).filter(Boolean)))];

  const filteredFaqs =
    activeCategory === "Toate"
      ? faqs
      : faqs.filter((faq) => faq.category === activeCategory);

  const toggleFaq = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section className={cn("space-y-8", className)}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-2xl space-y-2">
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
          <HelpCircle className="size-4" />
          <span>Suport și clarificări</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{subtitle}</p>
      </div>

      {/* Category filter pills */}
      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 cursor-pointer",
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* FAQ items */}
      <div className="space-y-3">
        {filteredFaqs.map((faq) => {
          const isOpen = openIds.has(faq.id);

          return (
            <Card
              key={faq.id}
              className={cn(
                "overflow-hidden transition-all duration-200 border-border bg-card",
                isOpen && "border-green-600/40 shadow-sm"
              )}
            >
              <button
                type="button"
                onClick={() => toggleFaq(faq.id)}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${faq.id}`}
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-medium text-foreground transition-colors hover:text-primary cursor-pointer sm:p-6"
              >
                <span className="text-base font-semibold leading-snug sm:text-lg">
                  {faq.question}
                </span>
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full bg-muted transition-transform duration-200 text-muted-foreground",
                    isOpen && "rotate-180 bg-primary/10 text-primary"
                  )}
                >
                  <ChevronDown className="size-4" />
                </span>
              </button>

              {isOpen && (
                <div
                  id={`faq-answer-${faq.id}`}
                  className="px-5 pb-5 pt-0 text-sm leading-relaxed text-muted-foreground sm:px-6 sm:pb-6"
                >
                  <div className="border-t border-border/60 pt-4">
                    <p>{faq.answer}</p>
                    {faq.category && (
                      <span className="mt-3 inline-block rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {faq.category}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
