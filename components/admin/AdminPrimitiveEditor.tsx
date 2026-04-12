"use client";

import { JsonNodeEditor } from "@/components/admin/JsonNodeEditor";
import { entityLabels, type AdminEntity, type JsonValue, type PathSegment } from "@/lib/admin-editor";

interface AdminPrimitiveEditorProps {
  entity: AdminEntity;
  value: JsonValue;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onArrayAdd: (path: PathSegment[]) => void;
  onArrayRemove: (path: PathSegment[], index: number) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}

export function AdminPrimitiveEditor({
  entity,
  value,
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: AdminPrimitiveEditorProps) {
  return (
    <JsonNodeEditor
      label={entityLabels[entity]}
      value={value}
      path={[]}
      entity={entity}
      onValueChange={onValueChange}
      onArrayAdd={onArrayAdd}
      onArrayRemove={onArrayRemove}
      onFileBrowseUpload={onFileBrowseUpload}
      isPathUploading={isPathUploading}
    />
  );
}
