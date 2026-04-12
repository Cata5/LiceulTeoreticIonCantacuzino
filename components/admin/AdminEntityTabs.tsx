"use client";

import { Button } from "@/components/ui/button";
import { entities, entityLabels, type AdminEntity } from "@/lib/admin-editor";

interface AdminEntityTabsProps {
  entity: AdminEntity;
  onChange: (entity: AdminEntity) => void;
}

export function AdminEntityTabs({ entity, onChange }: AdminEntityTabsProps) {
  return (
    <div className="flex items-center gap-3">
      <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Module editabile
      </p>
      <div className="flex flex-1 flex-wrap gap-2">
        {entities.map((item) => {
          const active = item === entity;

          return (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={active ? "default" : "secondary"}
              className={`shrink-0 rounded-full px-4 ${active ? "shadow-sm" : ""}`}
              onClick={() => onChange(item)}
            >
              {entityLabels[item]}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
