"use client";

import { AdminArrayGallery } from "@/components/admin/AdminArrayGallery";
import { AdminArrayItemEditor } from "@/components/admin/AdminArrayItemEditor";
import type { AdminEntity, JsonValue, PathSegment } from "@/lib/admin-editor";

interface AdminArrayEditorProps {
  entity: AdminEntity;
  galleryTitle: string;
  itemLabelPrefix: string;
  items: JsonValue[];
  selectedIndex: number | null;
  basePath: PathSegment[];
  onSelectIndex: (index: number) => void;
  onAdd: () => void;
  onRemoveSelected: () => void;
  emptyListMessage?: string;
  emptySelectionMessage?: string;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onArrayAdd: (path: PathSegment[]) => void;
  onArrayRemove: (path: PathSegment[], index: number) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}

export function AdminArrayEditor({
  entity,
  galleryTitle,
  itemLabelPrefix,
  items,
  selectedIndex,
  basePath,
  onSelectIndex,
  onAdd,
  onRemoveSelected,
  emptyListMessage,
  emptySelectionMessage = "Selecteaza un element din galerie pentru editare.",
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: AdminArrayEditorProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
      <AdminArrayGallery
        title={galleryTitle}
        items={items}
        selectedIndex={selectedIndex}
        onSelectIndex={onSelectIndex}
        onAdd={onAdd}
        emptyMessage={emptyListMessage}
      />

      <div className="space-y-4 rounded-2xl border border-border bg-background/40 p-4 lg:p-5">
        <AdminArrayItemEditor
          entity={entity}
          items={items}
          selectedIndex={selectedIndex}
          labelPrefix={itemLabelPrefix}
          basePath={basePath}
          emptySelectionMessage={emptySelectionMessage}
          onRemoveSelected={onRemoveSelected}
          onValueChange={onValueChange}
          onArrayAdd={onArrayAdd}
          onArrayRemove={onArrayRemove}
          onFileBrowseUpload={onFileBrowseUpload}
          isPathUploading={isPathUploading}
        />
      </div>
    </div>
  );
}
