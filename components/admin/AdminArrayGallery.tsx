"use client";

import { Button } from "@/components/ui/button";
import { getCollectionItemPreview, type JsonValue } from "@/lib/admin-editor";

interface AdminArrayGalleryProps {
  title: string;
  items: JsonValue[];
  selectedIndex: number | null;
  onSelectIndex: (index: number) => void;
  onAdd: () => void;
  addLabel?: string;
  emptyMessage?: string;
}

export function AdminArrayGallery({
  title,
  items,
  selectedIndex,
  onSelectIndex,
  onAdd,
  addLabel = "Adauga",
  emptyMessage = "Nu exista elemente. Apasa Adauga pentru a crea primul element.",
}: AdminArrayGalleryProps) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-background/40 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-base font-semibold">{title}</p>
        <Button size="sm" variant="secondary" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      ) : (
        <div className="max-h-[640px] space-y-3 overflow-auto pr-2">
          {items.map((item, index) => {
            const { title: itemTitle, subtitle } = getCollectionItemPreview(item, index);
            const active = selectedIndex === index;

            return (
              <button
                key={`array-item-${index}`}
                type="button"
                onClick={() => onSelectIndex(index)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-border bg-background/70 hover:bg-accent/60"
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Element {index + 1}
                </p>
                <p className="mt-1 text-sm font-semibold">{itemTitle}</p>
                <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
