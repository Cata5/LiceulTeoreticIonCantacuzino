"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Info } from "lucide-react";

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

const DEFAULT_MAIN_NAVBAR_LINKS = [
  { title: "Acasă", href: "/" },
  { title: "Istoric", href: "/istoric-liceu" },
  { title: "Ofertă educațională", href: "/oferta-educationala" },
  { title: "Noutăți", href: "/noutati" },
  { title: "Proiecte", href: "/proiecte" },
  { title: "Profesori", href: "/profesori" },
  { title: "Contact", href: "/contact" },
];

const DEFAULT_TOPBAR_NAVBAR_LINKS = [
  { title: "Admitere", href: "/oferta-educationala" },
  { title: "Orar", href: "/orar" },
  { title: "Clase", href: "/clase" },
  { title: "Rezultate", href: "/rezultate" },
  { title: "Documente", href: "/documente" },
  { title: "E-learning", href: "/elearning" },
  { title: "Orientare", href: "/orientare" },
];

function normalizeEntityDataForAdmin(targetEntity: AdminEntity, data: JsonValue): JsonValue {
  if (targetEntity === "settings" && isJsonObject(data)) {
    const navbar = isJsonObject(data.navbar) ? { ...data.navbar } : {};
    const links =
      Array.isArray(navbar.links) && navbar.links.length > 0
        ? navbar.links
        : DEFAULT_MAIN_NAVBAR_LINKS;
    const topBarLinks =
      Array.isArray(navbar.topBarLinks) && navbar.topBarLinks.length > 0
        ? navbar.topBarLinks
        : DEFAULT_TOPBAR_NAVBAR_LINKS;

    return {
      ...data,
      navbar: {
        ...navbar,
        links,
        topBarLinks,
      },
    };
  }

  if (targetEntity !== "documents" || !isJsonObject(data)) {
    return data;
  }

  const currentIssues = Array.isArray(data.magazineIssues) ? data.magazineIssues : [];
  const currentDocs = Array.isArray(data.documents) ? data.documents : [];
  const currentCategories = Array.isArray(data.documentCategories)
    ? (data.documentCategories as string[])
    : [];

  const defaultCategories = ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"];
  const categorySet = new Set<string>();
  const mergedCategories: string[] = [];

  currentCategories.forEach((cat) => {
    const trimmed = typeof cat === "string" ? cat.trim() : "";
    if (trimmed && !categorySet.has(trimmed)) {
      categorySet.add(trimmed);
      mergedCategories.push(trimmed);
    }
  });

  if (mergedCategories.length === 0) {
    defaultCategories.forEach((cat) => {
      if (!categorySet.has(cat)) {
        categorySet.add(cat);
        mergedCategories.push(cat);
      }
    });
  }

  const defaultCategory = mergedCategories[0] ?? "Documente Generale";

  const normalizedDocs = currentDocs.map((item, index) => {
    if (isJsonObject(item)) {
      const cat =
        typeof item.category === "string" && item.category.trim()
          ? item.category.trim()
          : defaultCategory;

      if (!categorySet.has(cat)) {
        categorySet.add(cat);
        mergedCategories.push(cat);
      }

      return {
        ...item,
        id: typeof item.id === "string" && item.id ? item.id : `doc-${index + 1}`,
        title: typeof item.title === "string" ? item.title : "Document nou",
        href: typeof item.href === "string" ? item.href : "#",
        type: typeof item.type === "string" ? item.type : "PDF",
        category: cat,
      };
    }
    return item;
  });

  return {
    ...data,
    documentCategories: mergedCategories,
    documents: normalizedDocs,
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
    return "";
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
    const isUrlField = isLikelyUrlField(path, fieldLabel);

    // Explicitly keep image and URL removals by avoiding old-value restoration for cleared fields.
    if (isImageField) {
      return getEmptyStringFallback(path);
    }

    if (isUrlField) {
      return "";
    }

    const key = typeof lastSegment === "string" ? lastSegment.toLowerCase() : "";
    if (["sourceurl", "link", "linktext", "externalurl", "pdfurl", "role", "email", "details", "notes", "description"].includes(key)) {
      return "";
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

function getStaticAdminDataUrl(targetEntity: string) {
  if (typeof window !== "undefined") {
    const pathname = window.location.pathname;
    const parts = pathname.split("/").filter(Boolean);
    const adminIndex = parts.indexOf("admin");
    if (adminIndex > 0) {
      const prefix = parts.slice(0, adminIndex).join("/");
      return `/${prefix}/admin-data/${targetEntity}.json`;
    }
  }
  return `/admin-data/${targetEntity}.json`;
}

export default function AdminPage() {
  const [entity, setEntity] = useState<AdminEntity>("news");
  const [documentView, setDocumentView] = useState<DocumentsAdminView>("docs");
  const [preferencesHydrated, setPreferencesHydrated] = useState(false);
  const [draftData, setDraftData] = useState<JsonValue | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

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

    let rawData: unknown = null;
    let isStaticMode = false;

    // 1. Try dynamic server API first
    try {
      const response = await fetch(`/api/admin/content?entity=${targetEntity}`, {
        cache: "no-store",
        credentials: "same-origin",
      });

      if (response.status === 401 || response.status === 403) {
        window.location.href = "/admin/login";
        return;
      }

      if (response.ok) {
        const payload = (await response.json()) as {
          data?: unknown;
          error?: string;
        };
        if (payload.data !== undefined) {
          rawData = payload.data;
        }
      }
    } catch {
      // Dynamic API not reachable (e.g. static site or network error)
    }

    // 2. Fallback: on static hosting (GitHub Pages), load pre-exported JSON snapshot
    if (rawData === null) {
      try {
        const staticBaseUrl = getStaticAdminDataUrl(targetEntity);
        const staticUrl = `${staticBaseUrl}${staticBaseUrl.includes("?") ? "&" : "?"}t=${Date.now()}`;
        const staticRes = await fetch(staticUrl, { cache: "no-store" });
        if (staticRes.ok) {
          rawData = await staticRes.json();
          isStaticMode = true;
        }
      } catch (staticErr) {
        console.warn("Could not load static snapshot for", targetEntity, staticErr);
      }
    }

    if (rawData === null) {
      setError("Nu am putut încărca datele pentru această secțiune.");
      setIsLoading(false);
      return;
    }

    if (isStaticMode) {
      setIsDemoMode(true);
    }

    try {
      if (!isJsonValue(rawData)) {
        throw new Error("Datele primite nu sunt într-un format editabil.");
      }

      const normalizedData = normalizeEntityDataForAdmin(targetEntity, rawData);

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
        loadError instanceof Error ? loadError.message : "Eroare necunoscută la încărcare.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const storedEntity = window.localStorage.getItem(ADMIN_ENTITY_STORAGE_KEY);
      const storedView = window.localStorage.getItem(ADMIN_DOCUMENT_VIEW_STORAGE_KEY);

      setTimeout(() => {
        if (isKnownAdminEntity(storedEntity)) {
          setEntity(storedEntity);
        }

        if (storedView === "reviste" || storedView === "orar") {
          setDocumentView(storedView);
        }
        setPreferencesHydrated(true);
      }, 0);
    } catch {
      setTimeout(() => {
        setPreferencesHydrated(true);
      }, 0);
    }
  }, []);

  useEffect(() => {
    if (!preferencesHydrated) {
      return;
    }

    const timer = setTimeout(() => {
      void loadEntity(entity);
    }, 0);

    return () => clearTimeout(timer);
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
    const timer = setTimeout(() => {
      if (!Array.isArray(draftData) || draftData.length === 0) {
        setSelectedItemIndex((prev) => (prev !== null ? null : prev));
        return;
      }

      setSelectedItemIndex((prev) => {
        if (prev === null || prev >= draftData.length) {
          return 0;
        }
        return prev;
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [draftData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isJsonObject(draftData)) {
        setSelectedSectionKey((prev) => (prev !== null ? null : prev));
        setSelectedSectionItemIndex((prev) => (prev !== null ? null : prev));
        return;
      }

      const keys = Object.keys(draftData);

      if (keys.length === 0) {
        setSelectedSectionKey((prev) => (prev !== null ? null : prev));
        setSelectedSectionItemIndex((prev) => (prev !== null ? null : prev));
        return;
      }

      setSelectedSectionKey((prevKey) => {
        const normalizedSection = prevKey && keys.includes(prevKey) ? prevKey : keys[0];
        const sectionValue = draftData[normalizedSection];

        setSelectedSectionItemIndex((prevItem) => {
          if (Array.isArray(sectionValue)) {
            if (sectionValue.length === 0) {
              return null;
            }
            if (prevItem === null || prevItem >= sectionValue.length) {
              return 0;
            }
            return prevItem;
          }
          return null;
        });

        return normalizedSection;
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [draftData]);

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
              cover: "",
            },
          ];
        }

        if (entity === "projects" && path.length === 0) {
          const nextIndex = node.length + 1;
          return [
            ...node,
            {
              id: `proiect-${Date.now()}`,
              slug: `proiect-${nextIndex}`,
              title: `Proiect Nou ${nextIndex}`,
              summary: "Scurt rezumat al proiectului...",
              description: ["Primul paragraf al descrierii proiectului."],
              image: "/images/transparent.svg",
              tags: ["Educație"],
              period: "2025 - 2026",
              link: "",
              linkText: "Vezi aici",
              hasGallery: false,
              gallery: [],
            },
          ];
        }

        if (entity === "news" && path.length === 0) {
          const nextIndex = node.length + 1;
          return [
            ...node,
            {
              id: `noutate-${Date.now()}`,
              slug: `noutate-${nextIndex}`,
              title: `Noutate Nouă ${nextIndex}`,
              excerpt: "Scurt rezumat al articolului...",
              content: ["Primul paragraf al articolului."],
              date: new Date().toISOString().slice(0, 10),
              category: "Activitati",
              image: "/images/transparent.svg",
              sourceUrl: "",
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
      setError(`Există link-uri invalide: ${invalidUrlPaths.slice(0, 3).join(", ")}`);
      setStatus(null);
      return;
    }

    if (isDemoMode) {
      setIsSaving(true);
      setTimeout(() => {
        setDraftData(normalizedDraftData);
        setSavedDataSnapshot(JSON.stringify(normalizedDraftData));
        setStatus("Modificările au fost aplicate temporar în memorie. Notă: Fiind pe o găzduire statică (GitHub Pages), salvarea pe disc necesită un server de producție cu backend activ.");
        setIsSaving(false);
      }, 350);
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
        throw new Error(payload.error ?? "Nu am putut salva modificările.");
      }

      setDraftData(normalizedDraftData);
      setSavedDataSnapshot(JSON.stringify(normalizedDraftData));
      setStatus("Modificările au fost salvate cu succes.");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Eroare necunoscută la salvare.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const uploadFileToAdminStorage = useCallback(
    async (selectedFile: File) => {
      if (isDemoMode) {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string) || "/images/transparent.svg");
          reader.readAsDataURL(selectedFile);
        });
      }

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
        throw new Error(payload.error ?? "Încărcarea fișierului a eșuat.");
      }

      return payload.url;
    },
    [entity, isDemoMode]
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
          uploadError instanceof Error ? uploadError.message : "Eroare necunoscută la încărcare.";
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
    if (isDemoMode) {
      window.location.href = "/";
      return;
    }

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
        throw new Error("Nu am putut închide sesiunea.");
      }

      window.location.href = "/admin/login";
    } catch (logoutError) {
      const message =
        logoutError instanceof Error ? logoutError.message : "Eroare necunoscută la deconectare.";
      setError(message);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-32 sm:px-6 sm:pt-36 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panou de Administrare</h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground sm:text-base">
            Modificați conținutul website-ului prin formulare. Schimbările sunt salvate direct în
            baza de date SQLite și devin vizibile imediat pe site.
          </p>
        </div>
        <Button variant="outline" onClick={handleLogout} disabled={isLoggingOut}>
          {isLoggingOut ? "Se deconectează..." : isDemoMode ? "Ieșire pe site" : "Deconectare"}
        </Button>
      </div>

      {isDemoMode && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-300/70 bg-sky-50/80 p-3.5 text-xs text-sky-950 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-200 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-200 text-sky-900 font-bold dark:bg-sky-800 dark:text-sky-100">
              <Eye className="h-3 w-3" />
            </span>
            <p>
              <strong>Mod Previzualizare / Vizualizare (GitHub Pages)</strong>: Pe această găzduire statică puteți naviga și testa complet toate secțiunile din panou. Pentru salvare permanentă pe disc este necesară o instanță de producție cu server backend activ.
            </p>
          </div>
          <span className="rounded-md border border-sky-300 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-800 dark:border-sky-700 dark:bg-sky-900 dark:text-sky-200">
            Previzualizare activă
          </span>
        </div>
      )}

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
