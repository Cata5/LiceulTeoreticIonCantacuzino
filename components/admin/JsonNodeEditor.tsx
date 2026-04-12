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
  type JsonValue,
  type PathSegment,
} from "@/lib/admin-editor";

export interface JsonNodeEditorProps {
  label: string;
  value: JsonValue;
  path: PathSegment[];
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
  onValueChange,
  onArrayAdd,
  onArrayRemove,
  onFileBrowseUpload,
  isPathUploading,
}: JsonNodeEditorProps) {
  if (Array.isArray(value)) {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-background/40 p-4">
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

        <div className="grid gap-4">
          {value.map((item, index) => (
            <div
              key={`${pathToId(path)}-${index}`}
              className="rounded-2xl border border-border/80 bg-background/60 p-4"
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

    return (
      <div className="space-y-4 rounded-3xl border border-border bg-background/40 p-4 lg:p-5">
        {path.length > 0 ? <p className="text-base font-semibold text-foreground">{label}</p> : null}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          {entries.map(([key, nestedValue]) => {
            const nestedPath = [...path, key];
            const isComplex = Array.isArray(nestedValue) || isJsonObject(nestedValue);
            const isLongString =
              typeof nestedValue === "string" &&
              (nestedValue.length > 50 || nestedValue.includes("\n"));
            const isUrlOrImage =
              typeof nestedValue === "string" && isLikelyUrlField(nestedPath, formatFieldLabel(key));

            const takeFullWidth = isComplex || isLongString || isUrlOrImage;

            return (
              <div
                key={`${pathToId(nestedPath)}-${key}`}
                className={takeFullWidth ? "md:col-span-2 lg:col-span-12" : "md:col-span-1 lg:col-span-6"}
              >
                <JsonNodeEditor
                  label={formatFieldLabel(key)}
                  value={nestedValue}
                  path={nestedPath}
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
        <span className="font-medium">{label}</span>
        <Input
          type="number"
          className="h-10 rounded-xl px-3 shadow-sm"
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
    const isPdf = isLikelyPdfField(path, label);
    const showFileBrowse = (isImage || isPdf) && typeof onFileBrowseUpload === "function";
    const useTextarea = value.length > 60 || value.includes("\n") || showUrlValidation;
    const uploadBusy = isPathUploading ? isPathUploading(path) : false;
    const hasInvalidUrl = showUrlValidation && !isSafeAdminUrl(value);

    return (
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium text-muted-foreground">{label}</span>
        {useTextarea ? (
          <textarea
            value={value}
            onChange={(event) => onValueChange(path, event.target.value)}
            className="min-h-24 w-full resize-y rounded-2xl border border-border bg-background/80 p-3.5 text-sm leading-6 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          />
        ) : (
          <Input
            className="h-10 rounded-xl px-3 shadow-sm"
            value={value}
            onChange={(event) => onValueChange(path, event.target.value)}
          />
        )}

        {showFileBrowse ? (
          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-border bg-background/50 p-4">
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
