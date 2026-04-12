"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { entityLabels, formatFieldLabel, getCollectionItemPreview, isJsonObject, type AdminEntity, type JsonValue, type PathSegment } from "@/lib/admin-editor";

import { JsonNodeEditor } from "@/components/admin/JsonNodeEditor";

export interface AdminContentEditorProps {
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
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onArrayAdd: (path: PathSegment[]) => void;
  onArrayRemove: (path: PathSegment[], index: number) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}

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
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: AdminContentEditorProps) {
  const isCompactSettingsEditor = entity === "settings";

  return (
    <Card className={isCompactSettingsEditor ? "p-4" : "p-5"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Editor: {entityLabels[entity]}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={onReload} disabled={isLoading}>
            Reincarca
          </Button>
          <Button onClick={onSave} disabled={isLoading || isSaving || !dirty}>
            {isSaving ? "Se salveaza..." : "Salveaza"}
          </Button>
        </div>
      </div>

      <div className="mt-4">
        {draftData !== null ? (
          Array.isArray(draftData) ? (
            <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
              <div className="space-y-3 rounded-2xl border border-border bg-background/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-semibold">Galerie elemente</p>
                  <Button size="sm" variant="secondary" onClick={onAddRootItem}>
                    Adauga
                  </Button>
                </div>

                {draftData.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
                    Nu exista elemente. Apasa Adauga pentru a crea primul element.
                  </div>
                ) : (
                  <div className="max-h-[640px] space-y-3 overflow-auto pr-2">
                    {draftData.map((item, index) => {
                      const { title, subtitle } = getCollectionItemPreview(item, index);
                      const active = selectedItemIndex === index;

                      return (
                        <button
                          key={`root-item-${index}`}
                          type="button"
                          onClick={() => onSelectRootItem(index)}
                          className={`w-full rounded-xl border p-3 text-left transition ${
                            active
                              ? "border-emerald-500 bg-emerald-500/10"
                              : "border-border bg-background/70 hover:bg-accent/60"
                          }`}
                        >
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Element {index + 1}
                          </p>
                          <p className="mt-1 text-sm font-semibold">{title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-4 rounded-2xl border border-border bg-background/40 p-4 lg:p-5">
                {selectedItemIndex !== null && draftData[selectedItemIndex] !== undefined ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-base font-semibold">Editezi elementul {selectedItemIndex + 1}</p>
                      <Button size="sm" variant="outline" onClick={onRemoveRootItem}>
                        Sterge elementul curent
                      </Button>
                    </div>

                    <JsonNodeEditor
                      label={`${entityLabels[entity]} ${selectedItemIndex + 1}`}
                      value={draftData[selectedItemIndex]}
                      path={[selectedItemIndex]}
                      entity={entity}
                      onValueChange={onValueChange}
                      onArrayAdd={onArrayAdd}
                      onArrayRemove={onArrayRemove}
                      onFileBrowseUpload={onFileBrowseUpload}
                      isPathUploading={isPathUploading}
                    />
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
                    Selecteaza un element din galerie pentru editare.
                  </div>
                )}
              </div>
            </div>
          ) : isJsonObject(draftData) ? (
            <div className={isCompactSettingsEditor ? "space-y-4" : "space-y-6"}>
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-background/40 p-2">
                {Object.keys(draftData).map((key) => {
                  const sectionValue = draftData[key];
                  const isActive = selectedSectionKey === key;
                  const countLabel = Array.isArray(sectionValue) ? ` (${sectionValue.length})` : "";

                  return (
                    <button
                      key={`section-${key}`}
                      type="button"
                      onClick={() => onSelectSection(key)}
                      className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-emerald-500 text-white shadow-sm"
                          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                      }`}
                    >
                      {formatFieldLabel(key)}
                      <span className={isActive ? "text-emerald-100" : "text-muted-foreground"}>
                        {countLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className={isCompactSettingsEditor ? "space-y-4 rounded-2xl border border-border bg-background/40 p-4 lg:p-5" : "space-y-6 rounded-2xl border border-border bg-background/40 p-5 lg:p-6"}>
                {selectedSectionKey ? (
                  (() => {
                    const sectionValue = draftData[selectedSectionKey];

                    if (Array.isArray(sectionValue)) {
                      return (
                        <>
                          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-lg font-semibold">
                              {formatFieldLabel(selectedSectionKey)}
                            </p>
                            <Button size="sm" variant="secondary" onClick={onAddSelectedSectionItem}>
                              Adauga
                            </Button>
                          </div>

                          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
                            <div className="max-h-[640px] space-y-3 overflow-auto pr-2">
                              {sectionValue.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
                                  Nu exista elemente in aceasta sectiune.
                                </div>
                              ) : (
                                sectionValue.map((item, index) => {
                                  const { title, subtitle } = getCollectionItemPreview(item, index);
                                  const active = selectedSectionItemIndex === index;

                                  return (
                                    <button
                                      key={`${selectedSectionKey}-${index}`}
                                      type="button"
                                      onClick={() => onSelectSectionItem(index)}
                                      className={`w-full rounded-xl border p-3 text-left transition ${
                                        active
                                          ? "border-emerald-500 bg-emerald-500/10"
                                          : "border-border bg-background/70 hover:bg-accent/60"
                                      }`}
                                    >
                                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        Element {index + 1}
                                      </p>
                                      <p className="mt-1 text-sm font-semibold">{title}</p>
                                      <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
                                    </button>
                                  );
                                })
                              )}
                            </div>

                            <div className="space-y-5">
                              {selectedSectionItemIndex !== null &&
                              sectionValue[selectedSectionItemIndex] !== undefined ? (
                                <>
                                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-base font-semibold">
                                      Editezi elementul {selectedSectionItemIndex + 1}
                                    </p>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={onRemoveSelectedSectionItem}
                                    >
                                      Sterge elementul curent
                                    </Button>
                                  </div>

                                  <JsonNodeEditor
                                    label={`${formatFieldLabel(selectedSectionKey)} ${selectedSectionItemIndex + 1}`}
                                    value={sectionValue[selectedSectionItemIndex]}
                                    path={[selectedSectionKey, selectedSectionItemIndex]}
                                    entity={entity}
                                    onValueChange={onValueChange}
                                    onArrayAdd={onArrayAdd}
                                    onArrayRemove={onArrayRemove}
                                    onFileBrowseUpload={onFileBrowseUpload}
                                    isPathUploading={isPathUploading}
                                  />
                                </>
                              ) : (
                                <div className="rounded-2xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
                                  Selecteaza un element din aceasta sectiune pentru editare.
                                </div>
                              )}
                            </div>
                          </div>
                        </>
                      );
                    }

                    return (
                      <JsonNodeEditor
                        label={formatFieldLabel(selectedSectionKey)}
                        value={sectionValue}
                        path={[selectedSectionKey]}
                        entity={entity}
                        onValueChange={onValueChange}
                        onArrayAdd={onArrayAdd}
                        onArrayRemove={onArrayRemove}
                        onFileBrowseUpload={onFileBrowseUpload}
                        isPathUploading={isPathUploading}
                      />
                    );
                  })()
                ) : (
                  <div className="rounded-2xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
                    Selecteaza o sectiune pentru editare.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <JsonNodeEditor
              label={entityLabels[entity]}
              value={draftData}
              path={[]}
              entity={entity}
              onValueChange={onValueChange}
              onArrayAdd={onArrayAdd}
              onArrayRemove={onArrayRemove}
              onFileBrowseUpload={onFileBrowseUpload}
              isPathUploading={isPathUploading}
            />
          )
        ) : (
          <div className="rounded-2xl border border-border bg-background/60 p-4 text-sm text-muted-foreground">
            Se incarca datele...
          </div>
        )}
      </div>

      {status ? <p className="mt-3 text-sm text-emerald-600 dark:text-emerald-300">{status}</p> : null}
      {error ? <p className="mt-3 text-sm text-red-600 dark:text-red-300">{error}</p> : null}
    </Card>
  );
}
