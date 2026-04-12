"use client";

import { JsonNodeEditor } from "@/components/admin/JsonNodeEditor";
import { Button } from "@/components/ui/button";
import type { AdminEntity, JsonValue, PathSegment } from "@/lib/admin-editor";

interface AdminArrayItemEditorProps {
  entity: AdminEntity;
  items: JsonValue[];
  selectedIndex: number | null;
  labelPrefix: string;
  basePath: PathSegment[];
  emptySelectionMessage: string;
  onRemoveSelected: () => void;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onArrayAdd: (path: PathSegment[]) => void;
  onArrayRemove: (path: PathSegment[], index: number) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}

export function AdminArrayItemEditor({
  entity,
  items,
  selectedIndex,
  labelPrefix,
  basePath,
  emptySelectionMessage,
  onRemoveSelected,
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: AdminArrayItemEditorProps) {
  if (selectedIndex === null || items[selectedIndex] === undefined) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
        {emptySelectionMessage}
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base font-semibold">Editezi elementul {selectedIndex + 1}</p>
        <Button size="sm" variant="outline" onClick={onRemoveSelected}>
          Sterge elementul curent
        </Button>
      </div>

      <JsonNodeEditor
        label={`${labelPrefix} ${selectedIndex + 1}`}
        value={items[selectedIndex]}
        path={[...basePath, selectedIndex]}
        entity={entity}
        onValueChange={onValueChange}
        onArrayAdd={onArrayAdd}
        onArrayRemove={onArrayRemove}
        onFileBrowseUpload={onFileBrowseUpload}
        isPathUploading={isPathUploading}
      />
    </>
  );
}
