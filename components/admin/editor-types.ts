import type { AdminEntity, DocumentsAdminView, JsonValue, PathSegment } from "@/lib/admin-editor";

export interface AdminEntityTabProps {
  entity: AdminEntity;
  draftData: JsonValue | null;
  selectedItemIndex: number | null;
  selectedSectionKey: string | null;
  selectedSectionItemIndex: number | null;
  isLoading: boolean;
  isSaving: boolean;
  dirty: boolean;
  status: string | null;
  error: string | null;
  onReload: () => void;
  onSave: () => void;
  onAddRootItem: () => void;
  onRemoveRootItem: () => void;
  onSelectRootItem: (index: number) => void;
  onAddSelectedSectionItem: () => void;
  onRemoveSelectedSectionItem: () => void;
  onSelectSection: (key: string) => void;
  onSelectSectionItem: (index: number) => void;
  documentView?: DocumentsAdminView;
  onSelectDocumentView?: (view: DocumentsAdminView) => void;
  hiddenSectionKeys?: string[];
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onArrayAdd: (path: PathSegment[]) => void;
  onArrayRemove: (path: PathSegment[], index: number) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}
