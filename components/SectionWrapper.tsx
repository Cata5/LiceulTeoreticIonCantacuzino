import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionWrapperProps {
  id?: string;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

export default function SectionWrapper({
  id,
  title,
  subtitle,
  children,
  className,
}: SectionWrapperProps) {
  return (
    <section id={id} className={cn("py-12 sm:py-16", className)}>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <div className="mb-8 sm:mb-10">
            {title && (
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                <span aria-hidden="true" className="mb-3 block h-1 w-10 rounded-full bg-primary" />
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground sm:text-base">
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
