"use client";

import { AdminArrayEditor } from "@/components/admin/AdminArrayEditor";
import { AdminObjectEditor } from "@/components/admin/AdminObjectEditor";
import { AdminPrimitiveEditor } from "@/components/admin/AdminPrimitiveEditor";
import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { entityLabels, isJsonObject } from "@/lib/admin-editor";

export interface GenericEntityTabEditorProps extends AdminEntityTabProps {
  hiddenSectionKeys?: string[];
}

export function GenericEntityTabEditor({
  entity,
  draftData,
  selectedItemIndex,
  selectedSectionKey,
  selectedSectionItemIndex,
  hiddenSectionKeys,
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
}: GenericEntityTabEditorProps) {
  if (draftData === null) {
    return (
      <div className="rounded-2xl border border-border bg-background/60 p-4 text-sm text-muted-foreground">
        Se încarcă datele...
      </div>
    );
  }

  if (Array.isArray(draftData)) {
    return (
      <AdminArrayEditor
        entity={entity}
        galleryTitle="Listă elemente"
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
        hiddenSectionKeys={hiddenSectionKeys}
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
