/* eslint-disable @next/next/no-img-element */

import type { ReactNode } from "react";

import Breadcrumbs from "@/components/Breadcrumbs";
import SectionWrapper from "@/components/SectionWrapper";

interface LayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
  image?: string;
  imageAlt?: string;
}

export default function Layout({
  title,
  description,
  children,
  breadcrumbs,
  image,
  imageAlt = title,
}: LayoutProps) {
  return (
    <SectionWrapper className="pt-28 pb-10 sm:pt-36 sm:pb-14">
      {breadcrumbs && breadcrumbs.length > 0 ? <Breadcrumbs items={breadcrumbs} /> : null}
      <div className={image ? "mb-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center" : "mb-8 max-w-3xl"}>
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">{description}</p>
        </div>

        {image ? (
          <div className="relative min-h-56 overflow-hidden rounded-[1.75rem] border border-white/40 bg-black/5 shadow-xl shadow-black/10 dark:border-white/10">
            <img src={image} alt={imageAlt} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(6,95,70,0.4),transparent_60%)]" />
          </div>
        ) : null}
      </div>
      {children}
    </SectionWrapper>
  );
}
