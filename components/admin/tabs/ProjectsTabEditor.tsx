"use client";

import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { ProjectsManagerEditor } from "@/components/admin/tabs/ProjectsManagerEditor";

export function ProjectsTabEditor(props: AdminEntityTabProps) {
  return (
    <ProjectsManagerEditor
      draftData={props.draftData}
      onValueChange={props.onValueChange}
      onFileBrowseUpload={props.onFileBrowseUpload}
      isPathUploading={props.isPathUploading}
    />
  );
}
