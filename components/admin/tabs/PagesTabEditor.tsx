"use client";

import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { PagesSectionEditor } from "@/components/admin/tabs/PagesSectionEditor";

export function PagesTabEditor(props: AdminEntityTabProps) {
  return (
    <PagesSectionEditor
      data={props.draftData}
      onValueChange={props.onValueChange}
      onFileBrowseUpload={props.onFileBrowseUpload}
      isPathUploading={props.isPathUploading}
    />
  );
}

