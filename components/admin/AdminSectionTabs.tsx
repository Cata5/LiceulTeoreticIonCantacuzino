"use client";

import { formatFieldLabel, type JsonValue } from "@/lib/admin-editor";

interface AdminSectionTabsProps {
  sections: Record<string, JsonValue>;
  selectedSectionKey: string | null;
  onSelectSection: (key: string) => void;
  hiddenSectionKeys?: string[];
}

export function AdminSectionTabs({
  sections,
  selectedSectionKey,
  onSelectSection,
  hiddenSectionKeys = [],
}: AdminSectionTabsProps) {
  const hiddenKeys = new Set(hiddenSectionKeys);
  const visibleKeys = Object.keys(sections).filter((key) => !hiddenKeys.has(key));

  if (visibleKeys.length <= 1) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-background/40 p-2">
      {visibleKeys.map((key) => {
        const sectionValue = sections[key];
        const isActive = selectedSectionKey === key;
        const countLabel = Array.isArray(sectionValue) ? ` (${sectionValue.length})` : "";

        return (
          <button
            key={`section-${key}`}
            type="button"
            onClick={() => onSelectSection(key)}
            className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-green-700 text-white shadow-sm"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            }`}
          >
            {formatFieldLabel(key)}
            <span className={isActive ? "text-green-100" : "text-muted-foreground"}>
              {countLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
