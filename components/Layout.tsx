import type { ReactNode } from "react";

import Breadcrumbs from "@/components/Breadcrumbs";
import SectionWrapper from "@/components/SectionWrapper";

interface LayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}

export default function Layout({
  title,
  description,
  children,
  breadcrumbs,
}: LayoutProps) {
  return (
    <SectionWrapper className="pt-10 sm:pt-14">
      {breadcrumbs && breadcrumbs.length > 0 ? <Breadcrumbs items={breadcrumbs} /> : null}
      <div className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-base text-muted-foreground sm:text-lg">{description}</p>
      </div>
      {children}
    </SectionWrapper>
  );
}
