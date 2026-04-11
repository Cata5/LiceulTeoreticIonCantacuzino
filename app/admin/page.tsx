"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const entities = [
  "news",
  "projects",
  "classes",
  "teachers",
  "gallery",
  "documents",
  "results",
  "pages",
] as const;

type AdminEntity = (typeof entities)[number];

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
type JsonObject = { [key: string]: JsonValue };
type PathSegment = string | number;

const entityLabels: Record<AdminEntity, string> = {
  news: "Noutati",
  projects: "Proiecte",
  classes: "Clase",
  teachers: "Profesori",
  gallery: "Galerie",
  documents: "Documente + Revista + Orar",
  results: "Rezultate",
  pages: "Pagini statice",
};

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isJsonValue(value: unknown): value is JsonValue {
  if (value === null) {
    return true;
  }

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return true;
  }

  if (Array.isArray(value)) {
    return value.every((item) => isJsonValue(item));
  }

  if (isJsonObject(value)) {
    return Object.values(value).every((item) => isJsonValue(item));
  }

  return false;
}

function formatFieldLabel(key: string) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

function pathToId(path: PathSegment[]) {
  return path.length > 0 ? path.join(".") : "root";
}

function truncateText(value: string, max = 80) {
  return value.length > max ? `${value.slice(0, max - 1)}...` : value;
}

function getCookieValue(name: string) {
  const escapedName = name.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escapedName}=([^;]*)`));

  if (!match) {
    return null;
  }

  return decodeURIComponent(match[1]);
}

function getCollectionItemPreview(item: JsonValue, index: number) {
  const fallbackTitle = `Element ${index + 1}`;

  if (isJsonObject(item)) {
    const titleKeys = ["title", "name", "label", "slug", "id", "year"];
    const subtitleKeys = [
      "value",
      "category",
      "specialization",
      "subject",
      "role",
      "period",
      "id",
      "slug",
    ];

    const titleEntry = titleKeys.find((key) => {
      const value = item[key];
      return typeof value === "string" || typeof value === "number";
    });

    const subtitleEntry = subtitleKeys.find((key) => {
      const value = item[key];
      return typeof value === "string" || typeof value === "number";
    });

    const title = titleEntry ? truncateText(String(item[titleEntry])) : fallbackTitle;

    const subtitle = subtitleEntry
      ? truncateText(`${formatFieldLabel(subtitleEntry)}: ${String(item[subtitleEntry])}`)
      : `${Object.keys(item).length} campuri`;

    return { title, subtitle };
  }

  if (typeof item === "string") {
    return { title: truncateText(item) || fallbackTitle, subtitle: "Text" };
  }

  if (typeof item === "number") {
    return { title: String(item), subtitle: "Numar" };
  }

  if (typeof item === "boolean") {
    return { title: item ? "true" : "false", subtitle: "Boolean" };
  }

  return { title: fallbackTitle, subtitle: "Valoare" };
}

function buildTemplate(value: JsonValue): JsonValue {
  if (Array.isArray(value)) {
    return value.length > 0 ? buildTemplate(value[0]) : "";
  }

  if (isJsonObject(value)) {
    const template: JsonObject = {};

    for (const [key, nested] of Object.entries(value)) {
      template[key] = buildTemplate(nested);
    }

    return template;
  }

  if (typeof value === "number") {
    return 0;
  }

  if (typeof value === "boolean") {
    return false;
  }

  return "";
}

function updateAtPath(
  value: JsonValue,
  path: PathSegment[],
  updater: (current: JsonValue) => JsonValue
): JsonValue {
  if (path.length === 0) {
    return updater(value);
  }

  const [segment, ...rest] = path;

  if (Array.isArray(value) && typeof segment === "number") {
    return value.map((item, index) =>
      index === segment ? updateAtPath(item, rest, updater) : item
    );
  }

  if (isJsonObject(value) && typeof segment === "string" && segment in value) {
    return {
      ...value,
      [segment]: updateAtPath(value[segment], rest, updater),
    };
  }

  return value;
}

interface JsonNodeEditorProps {
  label: string;
  value: JsonValue;
  path: PathSegment[];
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onArrayAdd: (path: PathSegment[]) => void;
  onArrayRemove: (path: PathSegment[], index: number) => void;
}

function JsonNodeEditor({
  label,
  value,
  path,
  onValueChange,
  onArrayAdd,
  onArrayRemove,
}: JsonNodeEditorProps) {
  if (Array.isArray(value)) {
    return (
      <div className="space-y-3 rounded-2xl border border-border bg-background/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">
            {label}
            <span className="ml-2 text-xs font-medium text-muted-foreground">({value.length})</span>
          </p>
          <Button size="sm" variant="secondary" onClick={() => onArrayAdd(path)}>
            Adauga element
          </Button>
        </div>

        {value.length === 0 ? (
          <p className="text-sm text-muted-foreground">Lista este goala.</p>
        ) : null}

        {value.map((item, index) => (
          <div
            key={`${pathToId(path)}-${index}`}
            className="rounded-2xl border border-border/80 bg-background/60 p-3"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
            />
          </div>
        ))}
      </div>
    );
  }

  if (isJsonObject(value)) {
    const entries = Object.entries(value);

    return (
      <div className="space-y-3 rounded-2xl border border-border bg-background/40 p-4">
        {path.length > 0 ? <p className="text-sm font-semibold text-foreground">{label}</p> : null}

        <div className="grid gap-3 md:grid-cols-2">
          {entries.map(([key, nestedValue]) => {
            const nestedPath = [...path, key];
            const isComplex = Array.isArray(nestedValue) || isJsonObject(nestedValue);

            return (
              <div
                key={`${pathToId(nestedPath)}-${key}`}
                className={isComplex ? "md:col-span-2" : ""}
              >
                <JsonNodeEditor
                  label={formatFieldLabel(key)}
                  value={nestedValue}
                  path={nestedPath}
                  onValueChange={onValueChange}
                  onArrayAdd={onArrayAdd}
                  onArrayRemove={onArrayRemove}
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
      <label className="flex h-11 items-center gap-3 rounded-2xl border border-border bg-background/70 px-4 text-sm">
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
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <Input
          type="number"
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
    const useTextarea = value.length > 90 || value.includes("\n");

    return (
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-medium">{label}</span>
        {useTextarea ? (
          <textarea
            value={value}
            onChange={(event) => onValueChange(path, event.target.value)}
            className="min-h-28 w-full rounded-2xl border border-border bg-background/80 p-3 text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          />
        ) : (
          <Input value={value} onChange={(event) => onValueChange(path, event.target.value)} />
        )}
      </label>
    );
  }

  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className="font-medium">{label}</span>
      <Input
        value=""
        placeholder="null"
        onChange={(event) =>
          onValueChange(path, event.target.value.length > 0 ? event.target.value : null)
        }
      />
    </label>
  );
}

export default function AdminPage() {
  const [entity, setEntity] = useState<AdminEntity>("news");
  const [draftData, setDraftData] = useState<JsonValue | null>(null);

  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
  const [selectedSectionKey, setSelectedSectionKey] = useState<string | null>(null);
  const [selectedSectionItemIndex, setSelectedSectionItemIndex] = useState<number | null>(null);

  const [savedDataSnapshot, setSavedDataSnapshot] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const draftSnapshot = useMemo(() => (draftData === null ? "" : JSON.stringify(draftData)), [draftData]);

  const dirty = useMemo(
    () => draftData !== null && draftSnapshot !== savedDataSnapshot,
    [draftData, draftSnapshot, savedDataSnapshot]
  );

  const loadEntity = useCallback(async (targetEntity: AdminEntity) => {
    setIsLoading(true);
    setError(null);
    setStatus(null);

    try {
      const response = await fetch(`/api/admin/content?entity=${targetEntity}`, {
        cache: "no-store",
        credentials: "same-origin",
      });

      const payload = (await response.json()) as {
        data?: unknown;
        error?: string;
      };

      if (response.status === 401 || response.status === 403) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        throw new Error(payload.error ?? "Nu am putut incarca datele.");
      }

      if (!isJsonValue(payload.data)) {
        throw new Error("Datele primite nu sunt intr-un format JSON editabil.");
      }

      setDraftData(payload.data);

      if (Array.isArray(payload.data)) {
        setSelectedItemIndex(payload.data.length > 0 ? 0 : null);
        setSelectedSectionKey(null);
        setSelectedSectionItemIndex(null);
      } else if (isJsonObject(payload.data)) {
        const keys = Object.keys(payload.data);
        const firstKey = keys[0] ?? null;
        setSelectedSectionKey(firstKey);

        if (firstKey) {
          const firstValue = payload.data[firstKey];
          setSelectedSectionItemIndex(Array.isArray(firstValue) && firstValue.length > 0 ? 0 : null);
        } else {
          setSelectedSectionItemIndex(null);
        }

        setSelectedItemIndex(null);
      } else {
        setSelectedItemIndex(null);
        setSelectedSectionKey(null);
        setSelectedSectionItemIndex(null);
      }

      setSavedDataSnapshot(JSON.stringify(payload.data));
    } catch (loadError) {
      const message =
        loadError instanceof Error ? loadError.message : "Eroare necunoscuta la incarcare.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntity(entity);
  }, [entity, loadEntity]);

  useEffect(() => {
    if (!Array.isArray(draftData)) {
      if (selectedItemIndex !== null) {
        setSelectedItemIndex(null);
      }
      return;
    }

    if (draftData.length === 0) {
      if (selectedItemIndex !== null) {
        setSelectedItemIndex(null);
      }
      return;
    }

    if (selectedItemIndex === null || selectedItemIndex >= draftData.length) {
      setSelectedItemIndex(0);
    }
  }, [draftData, selectedItemIndex]);

  useEffect(() => {
    if (!isJsonObject(draftData)) {
      if (selectedSectionKey !== null) {
        setSelectedSectionKey(null);
      }
      if (selectedSectionItemIndex !== null) {
        setSelectedSectionItemIndex(null);
      }
      return;
    }

    const keys = Object.keys(draftData);

    if (keys.length === 0) {
      if (selectedSectionKey !== null) {
        setSelectedSectionKey(null);
      }
      if (selectedSectionItemIndex !== null) {
        setSelectedSectionItemIndex(null);
      }
      return;
    }

    const normalizedSection = selectedSectionKey && keys.includes(selectedSectionKey)
      ? selectedSectionKey
      : keys[0];

    if (normalizedSection !== selectedSectionKey) {
      setSelectedSectionKey(normalizedSection);
    }

    const sectionValue = draftData[normalizedSection];

    if (Array.isArray(sectionValue)) {
      if (sectionValue.length === 0) {
        if (selectedSectionItemIndex !== null) {
          setSelectedSectionItemIndex(null);
        }
      } else if (
        selectedSectionItemIndex === null ||
        selectedSectionItemIndex >= sectionValue.length
      ) {
        setSelectedSectionItemIndex(0);
      }
    } else if (selectedSectionItemIndex !== null) {
      setSelectedSectionItemIndex(null);
    }
  }, [draftData, selectedSectionKey, selectedSectionItemIndex]);

  const handleValueChange = useCallback((path: PathSegment[], nextValue: JsonValue) => {
    setDraftData((current) => {
      if (current === null) {
        return current;
      }

      return updateAtPath(current, path, () => nextValue);
    });
  }, []);

  const handleArrayAdd = useCallback((path: PathSegment[]) => {
    setDraftData((current) => {
      if (current === null) {
        return current;
      }

      return updateAtPath(current, path, (node) => {
        if (!Array.isArray(node)) {
          return node;
        }

        const template = node.length > 0 ? buildTemplate(node[0]) : "";
        return [...node, template];
      });
    });
  }, []);

  const handleArrayRemove = useCallback((path: PathSegment[], indexToRemove: number) => {
    setDraftData((current) => {
      if (current === null) {
        return current;
      }

      return updateAtPath(current, path, (node) => {
        if (!Array.isArray(node)) {
          return node;
        }

        return node.filter((_, index) => index !== indexToRemove);
      });
    });
  }, []);

  const handleAddRootItem = useCallback(() => {
    if (!Array.isArray(draftData)) {
      return;
    }

    const nextIndex = draftData.length;
    handleArrayAdd([]);
    setSelectedItemIndex(nextIndex);
  }, [draftData, handleArrayAdd]);

  const handleRemoveSelectedRootItem = useCallback(() => {
    if (!Array.isArray(draftData) || selectedItemIndex === null) {
      return;
    }

    const nextLength = draftData.length - 1;
    handleArrayRemove([], selectedItemIndex);

    if (nextLength <= 0) {
      setSelectedItemIndex(null);
      return;
    }

    setSelectedItemIndex(Math.min(selectedItemIndex, nextLength - 1));
  }, [draftData, selectedItemIndex, handleArrayRemove]);

  const handleSelectSection = useCallback((key: string) => {
    setSelectedSectionKey(key);

    if (!isJsonObject(draftData)) {
      setSelectedSectionItemIndex(null);
      return;
    }

    const sectionValue = draftData[key];
    if (Array.isArray(sectionValue)) {
      setSelectedSectionItemIndex(sectionValue.length > 0 ? 0 : null);
      return;
    }

    setSelectedSectionItemIndex(null);
  }, [draftData]);

  const handleAddSelectedSectionItem = useCallback(() => {
    if (!isJsonObject(draftData) || !selectedSectionKey) {
      return;
    }

    const sectionValue = draftData[selectedSectionKey];
    if (!Array.isArray(sectionValue)) {
      return;
    }

    const nextIndex = sectionValue.length;
    handleArrayAdd([selectedSectionKey]);
    setSelectedSectionItemIndex(nextIndex);
  }, [draftData, selectedSectionKey, handleArrayAdd]);

  const handleRemoveSelectedSectionItem = useCallback(() => {
    if (!isJsonObject(draftData) || !selectedSectionKey || selectedSectionItemIndex === null) {
      return;
    }

    const sectionValue = draftData[selectedSectionKey];
    if (!Array.isArray(sectionValue)) {
      return;
    }

    const nextLength = sectionValue.length - 1;
    handleArrayRemove([selectedSectionKey], selectedSectionItemIndex);

    if (nextLength <= 0) {
      setSelectedSectionItemIndex(null);
      return;
    }

    setSelectedSectionItemIndex(Math.min(selectedSectionItemIndex, nextLength - 1));
  }, [draftData, selectedSectionKey, selectedSectionItemIndex, handleArrayRemove]);

  const handleSave = async () => {
    if (draftData === null) {
      return;
    }

    const csrfToken = getCookieValue("admin_csrf");

    setIsSaving(true);
    setError(null);
    setStatus(null);

    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
        body: JSON.stringify({
          entity,
          data: draftData,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (response.status === 401 || response.status === 403) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        throw new Error(payload.error ?? "Nu am putut salva modificarile.");
      }

      setSavedDataSnapshot(JSON.stringify(draftData));
      setStatus("Modificarile au fost salvate.");
    } catch (saveError) {
      const message =
        saveError instanceof Error ? saveError.message : "Eroare necunoscuta la salvare.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Alege mai intai o imagine.");
      return;
    }

    const csrfToken = getCookieValue("admin_csrf");

    setIsUploading(true);
    setError(null);
    setStatus(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("entity", entity);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
        body: formData,
      });

      const payload = (await response.json()) as {
        url?: string;
        error?: string;
      };

      if (response.status === 401 || response.status === 403) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "Upload-ul a esuat.");
      }

      setUploadedUrl(payload.url);
      setStatus("Imagine urcata cu succes.");
    } catch (uploadError) {
      const message =
        uploadError instanceof Error ? uploadError.message : "Eroare necunoscuta la upload.";
      setError(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleLogout = async () => {
    const csrfToken = getCookieValue("admin_csrf");

    setIsLoggingOut(true);
    setError(null);
    setStatus(null);

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
      });

      if (!response.ok) {
        throw new Error("Nu am putut inchide sesiunea.");
      }

      window.location.href = "/admin/login";
    } catch (logoutError) {
      const message =
        logoutError instanceof Error ? logoutError.message : "Eroare necunoscuta la delogare.";
      setError(message);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panou Admin</h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground sm:text-base">
            Modifica continutul website-ului prin formular. Schimbarile sunt persistate in
            fisierele din data/ si devin vizibile dupa salvare si refresh.
          </p>
        </div>
        <Button variant="outline" onClick={handleLogout} disabled={isLoggingOut}>
          {isLoggingOut ? "Se delogheaza..." : "Logout"}
        </Button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6">
          <Card className="p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Module editabile
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              {entities.map((item) => (
                <Button
                  key={item}
                  variant={item === entity ? "default" : "secondary"}
                  className="justify-start"
                  onClick={() => setEntity(item)}
                >
                  {entityLabels[item]}
                </Button>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-border bg-background/70 p-3 text-xs text-muted-foreground">
              Pentru liste mari, selecteaza un singur element din galerie si editeaza doar acel element.
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-lg font-semibold">Upload imagine</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Formate acceptate: PNG, JPG, WEBP, GIF (maxim 5MB).
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
              <Button onClick={handleUpload} disabled={isUploading || !file}>
                {isUploading ? "Se urca..." : "Urca imagine"}
              </Button>
            </div>

            {uploadedUrl ? (
              <div className="mt-4 rounded-2xl border border-border bg-background/70 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  URL rezultat
                </p>
                <code className="mt-1 block break-all text-sm">{uploadedUrl}</code>
              </div>
            ) : null}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Editor: {entityLabels[entity]}</h2>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="secondary" onClick={() => loadEntity(entity)} disabled={isLoading}>
                  Reincarca
                </Button>
                <Button onClick={handleSave} disabled={isLoading || isSaving || !dirty}>
                  {isSaving ? "Se salveaza..." : "Salveaza"}
                </Button>
              </div>
            </div>

            <div className="mt-4">
              {draftData !== null ? (
                Array.isArray(draftData) ? (
                  <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
                    <div className="space-y-3 rounded-2xl border border-border bg-background/40 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">Galerie elemente</p>
                        <Button size="sm" variant="secondary" onClick={handleAddRootItem}>
                          Adauga
                        </Button>
                      </div>

                      {draftData.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-background/70 p-3 text-sm text-muted-foreground">
                          Nu exista elemente. Apasa Adauga pentru a crea primul element.
                        </div>
                      ) : (
                        <div className="max-h-[560px] space-y-2 overflow-auto pr-1">
                          {draftData.map((item, index) => {
                            const { title, subtitle } = getCollectionItemPreview(item, index);
                            const active = selectedItemIndex === index;

                            return (
                              <button
                                key={`${pathToId([index])}-gallery-card`}
                                type="button"
                                onClick={() => setSelectedItemIndex(index)}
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

                    <div className="space-y-3 rounded-2xl border border-border bg-background/40 p-4">
                      {selectedItemIndex !== null && draftData[selectedItemIndex] !== undefined ? (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold">Editezi elementul {selectedItemIndex + 1}</p>
                            <Button size="sm" variant="outline" onClick={handleRemoveSelectedRootItem}>
                              Sterge elementul curent
                            </Button>
                          </div>

                          <JsonNodeEditor
                            label={`${entityLabels[entity]} ${selectedItemIndex + 1}`}
                            value={draftData[selectedItemIndex]}
                            path={[selectedItemIndex]}
                            onValueChange={handleValueChange}
                            onArrayAdd={handleArrayAdd}
                            onArrayRemove={handleArrayRemove}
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
                  <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
                    <div className="space-y-2 rounded-2xl border border-border bg-background/40 p-3">
                      <p className="text-sm font-semibold">Sectiuni</p>
                      {Object.keys(draftData).map((key) => {
                        const sectionValue = draftData[key];
                        const isActive = selectedSectionKey === key;
                        const countLabel = Array.isArray(sectionValue)
                          ? ` (${sectionValue.length})`
                          : "";

                        return (
                          <button
                            key={`section-${key}`}
                            type="button"
                            onClick={() => handleSelectSection(key)}
                            className={`w-full rounded-xl border px-3 py-2 text-left text-sm transition ${
                              isActive
                                ? "border-emerald-500 bg-emerald-500/10"
                                : "border-border bg-background/70 hover:bg-accent/60"
                            }`}
                          >
                            {formatFieldLabel(key)}
                            <span className="text-muted-foreground">{countLabel}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-3 rounded-2xl border border-border bg-background/40 p-4">
                      {selectedSectionKey ? (
                        (() => {
                          const sectionValue = draftData[selectedSectionKey];

                          if (Array.isArray(sectionValue)) {
                            return (
                              <>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-sm font-semibold">
                                    {formatFieldLabel(selectedSectionKey)}
                                  </p>
                                  <Button size="sm" variant="secondary" onClick={handleAddSelectedSectionItem}>
                                    Adauga
                                  </Button>
                                </div>

                                <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
                                  <div className="max-h-[520px] space-y-2 overflow-auto pr-1">
                                    {sectionValue.length === 0 ? (
                                      <div className="rounded-xl border border-dashed border-border bg-background/70 p-3 text-sm text-muted-foreground">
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
                                            onClick={() => setSelectedSectionItemIndex(index)}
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

                                  <div className="space-y-3">
                                    {selectedSectionItemIndex !== null &&
                                    sectionValue[selectedSectionItemIndex] !== undefined ? (
                                      <>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <p className="text-sm font-semibold">
                                            Editezi elementul {selectedSectionItemIndex + 1}
                                          </p>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleRemoveSelectedSectionItem}
                                          >
                                            Sterge elementul curent
                                          </Button>
                                        </div>

                                        <JsonNodeEditor
                                          label={`${formatFieldLabel(selectedSectionKey)} ${selectedSectionItemIndex + 1}`}
                                          value={sectionValue[selectedSectionItemIndex]}
                                          path={[selectedSectionKey, selectedSectionItemIndex]}
                                          onValueChange={handleValueChange}
                                          onArrayAdd={handleArrayAdd}
                                          onArrayRemove={handleArrayRemove}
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
                              onValueChange={handleValueChange}
                              onArrayAdd={handleArrayAdd}
                              onArrayRemove={handleArrayRemove}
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
                    onValueChange={handleValueChange}
                    onArrayAdd={handleArrayAdd}
                    onArrayRemove={handleArrayRemove}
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
        </div>
      </div>
    </div>
  );
}
