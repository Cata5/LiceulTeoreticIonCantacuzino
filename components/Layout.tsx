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
    <SectionWrapper className="pt-12 pb-10 sm:pt-16 sm:pb-14">
      {breadcrumbs && breadcrumbs.length > 0 ? <Breadcrumbs items={breadcrumbs} /> : null}
      <div className={image ? "mb-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center" : "mb-10 max-w-3xl"}>
        <div className="max-w-2xl border-l-4 border-primary pl-5">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">{description}</p>
        </div>

        {image ? (
          <div className="relative h-48 w-full max-w-sm shrink-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm sm:h-64 sm:w-72 lg:mx-0">
            <img
              src={image}
              alt={imageAlt}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </div>
        ) : null}
      </div>
      {children}
    </SectionWrapper>
  );
}
