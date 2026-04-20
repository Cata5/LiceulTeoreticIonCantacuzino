"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AdminContentEditor } from "@/components/admin/AdminContentEditor";
import { AdminEntityTabs } from "@/components/admin/AdminEntityTabs";
import {
  type AdminEntity,
  type DocumentsAdminView,
  type JsonValue,
  type PathSegment,
  buildTemplate,
  collectInvalidUrlPaths,
  entities,
  formatFieldLabel,
  isLikelyImageField,
  isLikelyUrlField,
  isJsonObject,
  isJsonValue,
  pathToId,
  updateAtPath,
} from "@/lib/admin-editor";

export const runtime = "nodejs";
const ADMIN_ENTITY_STORAGE_KEY = "admin:selectedEntity";
const ADMIN_DOCUMENT_VIEW_STORAGE_KEY = "admin:selectedDocumentsView";

function slugifyId(value: string, fallback: string) {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || fallback;
}

function normalizeMagazineIssueForAdmin(item: JsonValue, index: number): JsonValue {
  const fallbackTitle = `Revista ${index + 1}`;
  const fallbackId = `revista-${index + 1}`;

  if (isJsonObject(item)) {
    const title =
      typeof item.title === "string" && item.title.trim().length > 0
        ? item.title.trim()
        : fallbackTitle;
    const id =
      typeof item.id === "string" && item.id.trim().length > 0
        ? item.id.trim()
        : slugifyId(title, fallbackId);

    return {
      ...item,
      id,
      title,
      pdfUrl: typeof item.pdfUrl === "string" ? item.pdfUrl : "#",
      cover: typeof item.cover === "string" ? item.cover : "#",
    };
  }

  if (typeof item === "string") {
    const title = item.trim().length > 0 ? item.trim() : fallbackTitle;

    return {
      id: slugifyId(title, fallbackId),
      title,
      pdfUrl: "#",
      cover: "#",
    };
  }

  return {
    id: fallbackId,
    title: fallbackTitle,
    pdfUrl: "#",
    cover: "#",
  };
}

function normalizeEntityDataForAdmin(targetEntity: AdminEntity, data: JsonValue): JsonValue {
  if (targetEntity !== "documents" || !isJsonObject(data)) {
    return data;
  }

  const currentIssues = Array.isArray(data.magazineIssues) ? data.magazineIssues : [];

  return {
    ...data,
    magazineIssues: currentIssues.map((item, index) =>
      normalizeMagazineIssueForAdmin(item, index)
    ),
  };
}

function isKnownAdminEntity(value: string | null): value is AdminEntity {
  return typeof value === "string" && entities.includes(value as AdminEntity);
}

function getCookieValue(name: string) {
  const escapedName = name.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escapedName}=([^;]*)`));

  if (!match) {
    return null;
  }

  return decodeURIComponent(match[1]);
}

function getEmptyStringFallback(path: PathSegment[]) {
  const lastSegment = path[path.length - 1];
  const key = typeof lastSegment === "string" ? lastSegment.toLowerCase() : "";
  const label = typeof lastSegment === "string" ? formatFieldLabel(lastSegment) : "Field";

  if (key === "id") {
    return "auto_id";
  }

  if (key === "slug") {
    return "auto-slug";
  }

  if (key === "date") {
    return "2000-01-01";
  }

  if (key === "category") {
    return "Anunturi";
  }

  if (isLikelyImageField(path, label)) {
    return "/images/transparent.svg";
  }

  if (isLikelyUrlField(path, label)) {
    return "#";
  }

  // Zero-width char keeps schema non-empty but remains visually neutral.
  return "\u200B";
}

function normalizeEmptyStringsForSave(
  value: JsonValue,
  previousValue: JsonValue | undefined,
  path: PathSegment[] = []
): JsonValue {
  if (typeof value === "string") {
    if (value.trim().length > 0) {
      return value;
    }

    const lastSegment = path[path.length - 1];
    const fieldLabel = typeof lastSegment === "string" ? formatFieldLabel(lastSegment) : "Field";
    const isImageField = isLikelyImageField(path, fieldLabel);

    // Explicitly keep image removals by avoiding old-value restoration for cleared image fields.
    if (isImageField) {
      return getEmptyStringFallback(path);
    }

    if (typeof previousValue === "string" && previousValue.trim().length > 0) {
      return previousValue;
    }

    return getEmptyStringFallback(path);
  }

  if (Array.isArray(value)) {
    const previousArray = Array.isArray(previousValue) ? previousValue : [];

    return value.map((item, index) =>
      normalizeEmptyStringsForSave(item, previousArray[index], [...path, index])
    );
  }

  if (isJsonObject(value)) {
    const previousObject = isJsonObject(previousValue) ? previousValue : {};
    const result: Record<string, JsonValue> = {};

    for (const [key, nestedValue] of Object.entries(value)) {
      result[key] = normalizeEmptyStringsForSave(
        nestedValue,
        previousObject[key],
        [...path, key]
      );
    }

    return result;
  }

  return value;
}

export default function AdminPage() {
  const [entity, setEntity] = useState<AdminEntity>("news");
  const [documentView, setDocumentView] = useState<DocumentsAdminView>("docs");
  const [preferencesHydrated, setPreferencesHydrated] = useState(false);
  const [draftData, setDraftData] = useState<JsonValue | null>(null);

  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
  const [selectedSectionKey, setSelectedSectionKey] = useState<string | null>(null);
  const [selectedSectionItemIndex, setSelectedSectionItemIndex] = useState<number | null>(null);

  const [savedDataSnapshot, setSavedDataSnapshot] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [uploadingPathId, setUploadingPathId] = useState<string | null>(null);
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

      const normalizedData = normalizeEntityDataForAdmin(targetEntity, payload.data);

      setDraftData(normalizedData);

      if (Array.isArray(normalizedData)) {
        setSelectedItemIndex(normalizedData.length > 0 ? 0 : null);
        setSelectedSectionKey(null);
        setSelectedSectionItemIndex(null);
      } else if (isJsonObject(normalizedData)) {
        const keys = Object.keys(normalizedData);
        const firstKey = keys[0] ?? null;
        setSelectedSectionKey(firstKey);

        if (firstKey) {
          const firstValue = normalizedData[firstKey];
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

      setSavedDataSnapshot(JSON.stringify(normalizedData));
    } catch (loadError) {
      const message =
        loadError instanceof Error ? loadError.message : "Eroare necunoscuta la incarcare.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const storedEntity = window.localStorage.getItem(ADMIN_ENTITY_STORAGE_KEY);
      if (isKnownAdminEntity(storedEntity)) {
        setEntity(storedEntity);
      }

      const storedView = window.localStorage.getItem(ADMIN_DOCUMENT_VIEW_STORAGE_KEY);
      if (storedView === "reviste" || storedView === "orar") {
        setDocumentView(storedView);
      }
    } catch {
      // Ignore storage failures (private mode, disabled storage, etc.).
    } finally {
      setPreferencesHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!preferencesHydrated) {
      return;
    }

    loadEntity(entity);
  }, [entity, loadEntity, preferencesHydrated]);

  useEffect(() => {
    if (!preferencesHydrated) {
      return;
    }

    try {
      window.localStorage.setItem(ADMIN_ENTITY_STORAGE_KEY, entity);
    } catch {
      // Ignore storage failures (private mode, disabled storage, etc.).
    }
  }, [entity, preferencesHydrated]);

  useEffect(() => {
    if (!preferencesHydrated) {
      return;
    }

    try {
      window.localStorage.setItem(ADMIN_DOCUMENT_VIEW_STORAGE_KEY, documentView);
    } catch {
      // Ignore storage failures (private mode, disabled storage, etc.).
    }
  }, [documentView, preferencesHydrated]);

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

    const normalizedSection =
      selectedSectionKey && keys.includes(selectedSectionKey) ? selectedSectionKey : keys[0];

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

        if (
          entity === "documents" &&
          path.length === 1 &&
          path[0] === "magazineIssues"
        ) {
          const nextIndex = node.length + 1;
          const nextTitle = `Revista ${nextIndex}`;

          return [
            ...node,
            {
              id: `revista-${nextIndex}`,
              title: nextTitle,
              pdfUrl: "#",
              cover: "#",
            },
          ];
        }

        const template = node.length > 0 ? buildTemplate(node[0]) : "";
        return [...node, template];
      });
    });
  }, [entity]);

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

  const handleSelectSection = useCallback(
    (key: string) => {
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
    },
    [draftData]
  );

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

    let previousData: JsonValue | undefined;

    try {
      if (savedDataSnapshot) {
        const parsed = JSON.parse(savedDataSnapshot);
        if (isJsonValue(parsed)) {
          previousData = parsed;
        }
      }
    } catch {
      previousData = undefined;
    }

    const normalizedDraftData = normalizeEmptyStringsForSave(draftData, previousData);
    const invalidUrlPaths = collectInvalidUrlPaths(normalizedDraftData);

    if (invalidUrlPaths.length > 0) {
      setError(`Exista link-uri invalide: ${invalidUrlPaths.slice(0, 3).join(", ")}`);
      setStatus(null);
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
          data: normalizedDraftData,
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

      setDraftData(normalizedDraftData);
      setSavedDataSnapshot(JSON.stringify(normalizedDraftData));
      setStatus("Modificarile au fost salvate.");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Eroare necunoscuta la salvare.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const uploadFileToAdminStorage = useCallback(
    async (selectedFile: File) => {
      const csrfToken = getCookieValue("admin_csrf");
      const formData = new FormData();

      formData.append("file", selectedFile);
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
        throw new Error("Sesiunea a expirat.");
      }

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "Upload-ul a esuat.");
      }

      return payload.url;
    },
    [entity]
  );

  const handleFieldFileUpload = useCallback(
    async (path: PathSegment[], selectedFile: File) => {
      setUploadingPathId(pathToId(path));
      setError(null);
      setStatus(null);

      try {
        const url = await uploadFileToAdminStorage(selectedFile);
        handleValueChange(path, url);
        setStatus("Fișier încărcat și completat în câmp.");
      } catch (uploadError) {
        const message =
          uploadError instanceof Error ? uploadError.message : "Eroare necunoscuta la upload.";
        setError(message);
      } finally {
        setUploadingPathId(null);
      }
    },
    [handleValueChange, uploadFileToAdminStorage]
  );

  const isPathUploading = useCallback(
    (path: PathSegment[]) => uploadingPathId === pathToId(path),
    [uploadingPathId]
  );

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
    <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-32 sm:px-6 sm:pt-36 lg:px-8">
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

      <Card className="mt-6 p-3 sm:p-4">
        <AdminEntityTabs
          entity={entity}
          onChange={setEntity}
          documentView={documentView}
          onChangeDocumentView={setDocumentView}
        />
      </Card>

      <div className="mt-6">
        <AdminContentEditor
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
          onReload={() => loadEntity(entity)}
          onSave={handleSave}
          onAddRootItem={handleAddRootItem}
          onRemoveRootItem={handleRemoveSelectedRootItem}
          onSelectRootItem={setSelectedItemIndex}
          onAddSelectedSectionItem={handleAddSelectedSectionItem}
          onRemoveSelectedSectionItem={handleRemoveSelectedSectionItem}
          onSelectSection={handleSelectSection}
          onSelectSectionItem={setSelectedSectionItemIndex}
          documentView={documentView}
          onSelectDocumentView={setDocumentView}
          onValueChange={handleValueChange}
          onArrayAdd={handleArrayAdd}
          onArrayRemove={handleArrayRemove}
          onFileBrowseUpload={handleFieldFileUpload}
          isPathUploading={isPathUploading}
        />
      </div>
    </div>
  );
}
