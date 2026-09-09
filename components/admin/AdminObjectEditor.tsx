"use client";

import { AdminArrayEditor } from "@/components/admin/AdminArrayEditor";
import { JsonNodeEditor } from "@/components/admin/JsonNodeEditor";
import { AdminSectionTabs } from "@/components/admin/AdminSectionTabs";
import {
  formatFieldLabel,
  type AdminEntity,
  type JsonValue,
  type PathSegment,
} from "@/lib/admin-editor";

interface AdminObjectEditorProps {
  entity: AdminEntity;
  data: Record<string, JsonValue>;
  selectedSectionKey: string | null;
  selectedSectionItemIndex: number | null;
  onSelectSection: (key: string) => void;
  hiddenSectionKeys?: string[];
  onSelectSectionItem: (index: number) => void;
  onAddSelectedSectionItem: () => void;
  onRemoveSelectedSectionItem: () => void;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onArrayAdd: (path: PathSegment[]) => void;
  onArrayRemove: (path: PathSegment[], index: number) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}

export function AdminObjectEditor({
  entity,
  data,
  selectedSectionKey,
  selectedSectionItemIndex,
  onSelectSection,
  hiddenSectionKeys,
  onSelectSectionItem,
  onAddSelectedSectionItem,
  onRemoveSelectedSectionItem,
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: AdminObjectEditorProps) {
  const isCompactSettingsEditor = entity === "settings";
  const hiddenKeys = new Set(hiddenSectionKeys ?? []);
  const visibleKeys = Object.keys(data).filter((key) => !hiddenKeys.has(key));
  const activeSectionKey =
    selectedSectionKey && !hiddenKeys.has(selectedSectionKey)
      ? selectedSectionKey
      : visibleKeys[0] ?? null;
  const selectedSectionValue = activeSectionKey ? data[activeSectionKey] : undefined;

  return (
    <div className={isCompactSettingsEditor ? "space-y-4" : "space-y-6"}>
      <AdminSectionTabs
        sections={data}
        selectedSectionKey={activeSectionKey}
        onSelectSection={onSelectSection}
        hiddenSectionKeys={hiddenSectionKeys}
      />

      <div
        className={
          isCompactSettingsEditor
            ? "space-y-4 rounded-2xl border border-border bg-background/40 p-4 lg:p-5"
            : "space-y-6 rounded-2xl border border-border bg-background/40 p-5 lg:p-6"
        }
      >
        {activeSectionKey ? (
          Array.isArray(selectedSectionValue) ? (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-semibold">{formatFieldLabel(activeSectionKey)}</p>
              </div>

              <AdminArrayEditor
                entity={entity}
                galleryTitle="Listă elemente"
                itemLabelPrefix={formatFieldLabel(activeSectionKey)}
                items={selectedSectionValue}
                selectedIndex={selectedSectionItemIndex}
                basePath={[activeSectionKey]}
                onSelectIndex={onSelectSectionItem}
                onAdd={onAddSelectedSectionItem}
                onRemoveSelected={onRemoveSelectedSectionItem}
                emptyListMessage="Nu există elemente în această secțiune."
                emptySelectionMessage="Selectați un element din această secțiune pentru editare."
                onValueChange={onValueChange}
                onArrayAdd={onArrayAdd}
                onArrayRemove={onArrayRemove}
                onFileBrowseUpload={onFileBrowseUpload}
                isPathUploading={isPathUploading}
              />
            </>
          ) : selectedSectionValue !== undefined ? (
            <JsonNodeEditor
              label={formatFieldLabel(activeSectionKey)}
              value={selectedSectionValue}
              path={[activeSectionKey]}
              entity={entity}
              onValueChange={onValueChange}
              onArrayAdd={onArrayAdd}
              onArrayRemove={onArrayRemove}
              onFileBrowseUpload={onFileBrowseUpload}
              isPathUploading={isPathUploading}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
              Secțiunea selectată nu este disponibilă.
            </div>
          )
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
            Selectați o secțiune pentru editare.
          </div>
        )}
      </div>
    </div>
  );
}
