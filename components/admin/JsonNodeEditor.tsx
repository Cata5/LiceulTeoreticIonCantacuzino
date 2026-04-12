"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatFieldLabel,
  isJsonObject,
  isLikelyImageField,
  isLikelyPdfField,
  isLikelyUrlField,
  isSafeAdminUrl,
  pathToId,
  type AdminEntity,
  type JsonValue,
  type PathSegment,
} from "@/lib/admin-editor";

const publicBasePath = process.env.__NEXT_ROUTER_BASEPATH ?? "";

export interface JsonNodeEditorProps {
  label: string;
  value: JsonValue;
  path: PathSegment[];
  entity: AdminEntity;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onArrayAdd: (path: PathSegment[]) => void;
  onArrayRemove: (path: PathSegment[], index: number) => void;
  onFileBrowseUpload?: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading?: (path: PathSegment[]) => boolean;
}

export function JsonNodeEditor({
  label,
  value,
  path,
  entity,
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: JsonNodeEditorProps) {
  const isSettingsNavbarField = entity === "settings" && path.includes("navbar");
  const isSettingsNavbarLinksArray = isSettingsNavbarField && path[path.length - 1] === "links";

  if (Array.isArray(value)) {
    return (
      <div className="space-y-3 rounded-2xl border border-border bg-background/40 p-3.5 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base font-semibold">
            {label}
            <span className="ml-2 text-sm font-medium text-muted-foreground">({value.length})</span>
          </p>
          <Button size="sm" variant="secondary" onClick={() => onArrayAdd(path)}>
            Adauga element
          </Button>
        </div>

        {value.length === 0 ? (
          <p className="text-sm text-muted-foreground">Lista este goala.</p>
        ) : null}

        <div className="grid gap-3 lg:grid-cols-2">
          {value.map((item, index) => (
            <div
              key={`${pathToId(path)}-${index}`}
              className="rounded-2xl border border-border/80 bg-background/60 p-3.5"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Element {index + 1}
                </p>
                <Button size="sm" variant="outline" onClick={() => onArrayRemove(path, index)}>
                  Sterge
                </Button>
              </div>

              <JsonNodeEditor
                label={`${label} ${index + 1}`}
                value={item}
                path={[...path, index]}
                entity={entity}
                onValueChange={onValueChange}
                onArrayAdd={onArrayAdd}
                onArrayRemove={onArrayRemove}
                onFileBrowseUpload={onFileBrowseUpload}
                isPathUploading={isPathUploading}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isJsonObject(value)) {
    const entries = Object.entries(value);
    const isNavbarLinkObject = isSettingsNavbarField && path.includes("links");

    return (
      <div className="space-y-3 rounded-3xl border border-border bg-background/40 p-3.5 md:p-4">
        {(path.length > 0 && !isNavbarLinkObject) ? <p className="text-base font-semibold text-foreground">{label}</p> : null}

        <div className={isNavbarLinkObject ? "grid gap-3 grid-cols-1 md:grid-cols-2" : "grid gap-3 md:grid-cols-2 lg:grid-cols-4"}>
          {entries.map(([key, nestedValue]) => {
            const nestedPath = [...path, key];
            const isComplex = Array.isArray(nestedValue) || isJsonObject(nestedValue);
            const isShortPrimitive = typeof nestedValue === "boolean" || typeof nestedValue === "number" || (typeof nestedValue === "string" && nestedValue.length < 30 && !nestedValue.includes("\n"));
            const isLongString =
              typeof nestedValue === "string" &&
              (nestedValue.length > 50 || nestedValue.includes("\n"));
            const isUrlOrImage =
              typeof nestedValue === "string" && isLikelyUrlField(nestedPath, formatFieldLabel(key));

            const takeFullWidth = isComplex || isLongString || (!isSettingsNavbarField && isUrlOrImage);

            return (
              <div
                key={`${pathToId(nestedPath)}-${key}`}
                className={
                  isNavbarLinkObject
                    ? "col-span-1"
                    : takeFullWidth
                      ? "md:col-span-2 lg:col-span-4"
                      : isShortPrimitive
                        ? "col-span-1 lg:col-span-1"
                        : "md:col-span-1 lg:col-span-2"
                }
              >
                <JsonNodeEditor
                  label={formatFieldLabel(key)}
                  value={nestedValue}
                  path={nestedPath}
                  entity={entity}
                  onValueChange={onValueChange}
                  onArrayAdd={onArrayAdd}
                  onArrayRemove={onArrayRemove}
                  onFileBrowseUpload={onFileBrowseUpload}
                  isPathUploading={isPathUploading}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="flex h-10 items-center gap-3 rounded-xl border border-border bg-background/70 px-4 text-sm">
        <input
          type="checkbox"
          checked={value}
          onChange={(event) => onValueChange(path, event.target.checked)}
          className="size-4"
        />
        <span className="font-medium">{label}</span>
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium text-muted-foreground">{label}</span>
        <Input
          type="number"
          className="h-9 rounded-xl px-3 shadow-sm"
          value={String(value)}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            onValueChange(path, Number.isFinite(parsed) ? parsed : 0);
          }}
        />
      </label>
    );
  }

  if (typeof value === "string") {
    const showUrlValidation = isLikelyUrlField(path, label);
    const isImage = isLikelyImageField(path, label);
    const isPdf = isLikelyPdfField(entity, path, label);
    const showFileBrowse = (isImage || isPdf) && typeof onFileBrowseUpload === "function";
    const isSettingsNavbarLinksField = isSettingsNavbarField && path.includes("links");
    const useTextarea = (value.length > 60 || value.includes("\n") || (showUrlValidation && !isSettingsNavbarLinksField));
    const uploadBusy = isPathUploading ? isPathUploading(path) : false;
    const hasInvalidUrl = showUrlValidation && !isSafeAdminUrl(value);
    const previewSrc = value.startsWith("/") ? `${publicBasePath}${value}` : value;
    const showImagePreview = isImage && value.trim().length > 0;

    return (
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium text-muted-foreground">{label}</span>
        {useTextarea ? (
          <textarea
            value={value}
            onChange={(event) => onValueChange(path, event.target.value)}
            className="min-h-20 w-full resize-y rounded-xl border border-border bg-background/80 p-3 text-sm leading-5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          />
        ) : (
          <Input
            className="h-9 rounded-xl px-3 shadow-sm"
            value={value}
            onChange={(event) => onValueChange(path, event.target.value)}
          />
        )}

        {showImagePreview ? (
          <div className="mt-2 overflow-hidden rounded-xl border border-border bg-background/60">
            <div className="flex items-center justify-between border-b border-border/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <span>Previzualizare</span>
              <span>Logo curent</span>
            </div>
            <div className="flex items-center justify-center p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewSrc}
                alt={label}
                className="max-h-20 w-auto object-contain"
              />
            </div>
          </div>
        ) : null}

        {showFileBrowse ? (
          <div className="mt-2 flex flex-col gap-2 rounded-xl border border-border bg-background/50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Incarca {isPdf ? "document PDF" : "imagine"} direct in camp
            </p>
            <Input
              type="file"
              accept={isPdf ? "application/pdf" : "image/png,image/jpeg,image/webp,image/gif"}
              className="mt-1"
              disabled={uploadBusy}
              onChange={async (event) => {
                const selectedFile = event.target.files?.[0];
                event.currentTarget.value = "";

                if (!selectedFile || !onFileBrowseUpload) {
                  return;
                }

                await onFileBrowseUpload(path, selectedFile);
              }}
            />
            {uploadBusy ? <p className="text-xs text-muted-foreground">Se urca fisierul...</p> : null}
          </div>
        ) : null}

        {hasInvalidUrl ? (
          <p className="text-xs text-red-600 dark:text-red-300">
            Link invalid. Foloseste o cale locala (/cale-locala), caracterul # sau un URL complet cu http/https.
          </p>
        ) : null}
      </label>
    );
  }

  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-muted-foreground">{label}</span>
      <Input
        value=""
        className="h-10 rounded-xl px-3 shadow-sm"
        placeholder="null"
        onChange={(event) =>
          onValueChange(path, event.target.value.length > 0 ? event.target.value : null)
        }
      />
    </label>
  );
}
