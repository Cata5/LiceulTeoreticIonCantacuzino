"use client";

import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { ClassesManagerEditor } from "@/components/admin/tabs/ClassesManagerEditor";

export function ClassesTabEditor(props: AdminEntityTabProps) {
  return (
    <ClassesManagerEditor
      draftData={props.draftData}
      onValueChange={props.onValueChange}
    />
  );
}

