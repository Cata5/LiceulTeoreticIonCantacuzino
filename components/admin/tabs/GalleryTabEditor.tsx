"use client";

import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { GenericEntityTabEditor } from "@/components/admin/tabs/GenericEntityTabEditor";

export function GalleryTabEditor(props: AdminEntityTabProps) {
  return <GenericEntityTabEditor {...props} />;
}
