"use client";

import { AdminArrayEditor } from "@/components/admin/AdminArrayEditor";
import { AdminObjectEditor } from "@/components/admin/AdminObjectEditor";
import { AdminPrimitiveEditor } from "@/components/admin/AdminPrimitiveEditor";
import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { entityLabels, isJsonObject } from "@/lib/admin-editor";

export function GenericEntityTabEditor({
  entity,
  draftData,
  selectedItemIndex,
  selectedSectionKey,
  selectedSectionItemIndex,
  onAddRootItem,
  onRemoveRootItem,
  onSelectRootItem,
  onAddSelectedSectionItem,
  onRemoveSelectedSectionItem,
  onSelectSection,
  onSelectSectionItem,
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: AdminEntityTabProps) {
  if (draftData === null) {
    return (
      <div className="rounded-2xl border border-border bg-background/60 p-4 text-sm text-muted-foreground">
        Se incarca datele...
      </div>
    );
  }

  if (Array.isArray(draftData)) {
    return (
      <AdminArrayEditor
        entity={entity}
        galleryTitle="Galerie elemente"
        itemLabelPrefix={entityLabels[entity]}
        items={draftData}
        selectedIndex={selectedItemIndex}
        basePath={[]}
        onSelectIndex={onSelectRootItem}
        onAdd={onAddRootItem}
        onRemoveSelected={onRemoveRootItem}
        onValueChange={onValueChange}
        onArrayAdd={onArrayAdd}
        onArrayRemove={onArrayRemove}
        onFileBrowseUpload={onFileBrowseUpload}
        isPathUploading={isPathUploading}
      />
    );
  }

  if (isJsonObject(draftData)) {
    return (
      <AdminObjectEditor
        entity={entity}
        data={draftData}
        selectedSectionKey={selectedSectionKey}
        selectedSectionItemIndex={selectedSectionItemIndex}
        onSelectSection={onSelectSection}
        onSelectSectionItem={onSelectSectionItem}
        onAddSelectedSectionItem={onAddSelectedSectionItem}
        onRemoveSelectedSectionItem={onRemoveSelectedSectionItem}
        onValueChange={onValueChange}
        onArrayAdd={onArrayAdd}
        onArrayRemove={onArrayRemove}
        onFileBrowseUpload={onFileBrowseUpload}
        isPathUploading={isPathUploading}
      />
    );
  }

  return (
    <AdminPrimitiveEditor
      entity={entity}
      value={draftData}
      onValueChange={onValueChange}
      onArrayAdd={onArrayAdd}
      onArrayRemove={onArrayRemove}
      onFileBrowseUpload={onFileBrowseUpload}
      isPathUploading={isPathUploading}
    />
  );
}
