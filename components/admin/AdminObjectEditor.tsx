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
  const selectedSectionValue = selectedSectionKey ? data[selectedSectionKey] : undefined;

  return (
    <div className={isCompactSettingsEditor ? "space-y-4" : "space-y-6"}>
      <AdminSectionTabs
        sections={data}
        selectedSectionKey={selectedSectionKey}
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
        {selectedSectionKey ? (
          Array.isArray(selectedSectionValue) ? (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-semibold">{formatFieldLabel(selectedSectionKey)}</p>
              </div>

              <AdminArrayEditor
                entity={entity}
                galleryTitle="Listă elemente"
                itemLabelPrefix={formatFieldLabel(selectedSectionKey)}
                items={selectedSectionValue}
                selectedIndex={selectedSectionItemIndex}
                basePath={[selectedSectionKey]}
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
              label={formatFieldLabel(selectedSectionKey)}
              value={selectedSectionValue}
              path={[selectedSectionKey]}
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
