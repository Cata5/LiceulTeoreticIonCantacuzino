"use client";

import type { ComponentType } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AdminEntity } from "@/lib/admin-editor";
import { entityLabels } from "@/lib/admin-editor";

import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { ClassesTabEditor } from "@/components/admin/tabs/ClassesTabEditor";
import { DocumentsTabEditor } from "@/components/admin/tabs/DocumentsTabEditor";
import { FaqsTabEditor } from "@/components/admin/tabs/FaqsTabEditor";
import { GalleryTabEditor } from "@/components/admin/tabs/GalleryTabEditor";
import { MessagesTabEditor } from "@/components/admin/tabs/MessagesTabEditor";
import { NewsTabEditor } from "@/components/admin/tabs/NewsTabEditor";
import { PagesTabEditor } from "@/components/admin/tabs/PagesTabEditor";
import { ProjectsTabEditor } from "@/components/admin/tabs/ProjectsTabEditor";
import { ResultsTabEditor } from "@/components/admin/tabs/ResultsTabEditor";
import { SettingsTabEditor } from "@/components/admin/tabs/SettingsTabEditor";
import { TeachersTabEditor } from "@/components/admin/tabs/TeachersTabEditor";

export type AdminContentEditorProps = AdminEntityTabProps;

const entityEditorMap: Record<AdminEntity, ComponentType<AdminEntityTabProps>> = {
  settings: SettingsTabEditor,
  news: NewsTabEditor,
  projects: ProjectsTabEditor,
  classes: ClassesTabEditor,
  teachers: TeachersTabEditor,
  gallery: GalleryTabEditor,
  documents: DocumentsTabEditor,
  results: ResultsTabEditor,
  pages: PagesTabEditor,
  messages: MessagesTabEditor,
  faqs: FaqsTabEditor,
};

export function AdminContentEditor({
  entity,
  draftData,
  selectedItemIndex,
  selectedSectionKey,
  selectedSectionItemIndex,
  isLoading,
  isSaving,
  dirty,
  status,
  error,
  onReload,
  onSave,
  onAddRootItem,
  onRemoveRootItem,
  onSelectRootItem,
  onAddSelectedSectionItem,
  onRemoveSelectedSectionItem,
  onSelectSection,
  onSelectSectionItem,
  documentView,
  onSelectDocumentView,
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: AdminContentEditorProps) {
  const ActiveEntityEditor = entityEditorMap[entity];
  const isCompactSettingsEditor = entity === "settings";
  const isImmediateActionEntity = entity === "messages";

  return (
    <Card className={isCompactSettingsEditor ? "p-4" : "p-5"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Editare: {entityLabels[entity]}</h2>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={onReload} disabled={isLoading}>
              Reîncarcă
            </Button>
            {!isImmediateActionEntity ? (
              <Button onClick={onSave} disabled={isLoading || isSaving || !dirty}>
                {isSaving ? "Se salvează..." : "Salvează"}
              </Button>
            ) : null}
          </div>
          {status ? (
            <p className="text-sm text-green-800 dark:text-green-500">{status}</p>
          ) : null}
          {error ? <p className="text-sm text-red-600 dark:text-red-300">{error}</p> : null}
        </div>
      </div>

      <div className="mt-4">
        <ActiveEntityEditor
          entity={entity}
          draftData={draftData}
          selectedItemIndex={selectedItemIndex}
          selectedSectionKey={selectedSectionKey}
          selectedSectionItemIndex={selectedSectionItemIndex}
          isLoading={isLoading}
          isSaving={isSaving}
          dirty={dirty}
          status={status}
          error={error}
          onReload={onReload}
          onSave={onSave}
          onAddRootItem={onAddRootItem}
          onRemoveRootItem={onRemoveRootItem}
          onSelectRootItem={onSelectRootItem}
          onAddSelectedSectionItem={onAddSelectedSectionItem}
          onRemoveSelectedSectionItem={onRemoveSelectedSectionItem}
          onSelectSection={onSelectSection}
          onSelectSectionItem={onSelectSectionItem}
          documentView={documentView}
          onSelectDocumentView={onSelectDocumentView}
          onValueChange={onValueChange}
          onArrayAdd={onArrayAdd}
          onArrayRemove={onArrayRemove}
          onFileBrowseUpload={onFileBrowseUpload}
          isPathUploading={isPathUploading}
        />
      </div>

    </Card>
  );
}
