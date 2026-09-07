"use client";

import { Button } from "@/components/ui/button";
import {
  entities,
  entityLabels,
  type AdminEntity,
  type DocumentsAdminView,
} from "@/lib/admin-editor";

interface AdminEntityTabsProps {
  entity: AdminEntity;
  onChange: (entity: AdminEntity) => void;
  documentView?: DocumentsAdminView;
  onChangeDocumentView?: (view: DocumentsAdminView) => void;
}

const DOCUMENT_VIEW_TABS: Array<{ value: DocumentsAdminView; label: string }> = [
  { value: "docs", label: "Documente" },
  { value: "reviste", label: "Reviste" },
  { value: "orar", label: "Orar" },
];

export function AdminEntityTabs({
  entity,
  onChange,
  documentView,
  onChangeDocumentView,
}: AdminEntityTabsProps) {
  return (
    <div className="flex items-center gap-3">
      <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Module editabile
      </p>
      <div className="flex flex-1 flex-wrap gap-2">
        {entities.map((item) => {
          if (item === "documents") {
            return (
              <div key="documents-tabs" className="flex flex-wrap gap-2">
                {DOCUMENT_VIEW_TABS.map((tab) => {
                  const active = entity === "documents" && documentView === tab.value;

                  return (
                    <Button
                      key={tab.value}
                      type="button"
                      size="sm"
                      variant={active ? "default" : "secondary"}
                      className={`shrink-0 rounded-full px-4 ${active ? "shadow-sm" : ""}`}
                      onClick={() => {
                        onChange("documents");
                        onChangeDocumentView?.(tab.value);
                      }}
                    >
                      {tab.label}
                    </Button>
                  );
                })}
              </div>
            );
          }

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
