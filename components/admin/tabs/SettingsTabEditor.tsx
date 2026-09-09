"use client";

import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { GenericEntityTabEditor } from "@/components/admin/tabs/GenericEntityTabEditor";

export function SettingsTabEditor(props: AdminEntityTabProps) {
  return (
    <GenericEntityTabEditor
      {...props}
      hiddenSectionKeys={["navbar", "footer"]}
    />
  );
}
