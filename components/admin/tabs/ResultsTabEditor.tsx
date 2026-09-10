"use client";

import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { ResultsSectionEditor } from "@/components/admin/tabs/ResultsSectionEditor";

export function ResultsTabEditor(props: AdminEntityTabProps) {
  return (
    <ResultsSectionEditor
      data={props.draftData ?? undefined}
      onValueChange={props.onValueChange}
    />
  );
}
