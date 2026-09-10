"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FileText,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  isJsonObject,
  type JsonValue,
  type PathSegment,
} from "@/lib/admin-editor";
import { cn } from "@/lib/utils";

interface AdminDocItem {
  id: string;
  title: string;
  href: string;
  type: string;
  category: string;
}

interface DocumentsSectionEditorProps {
  draftData: JsonValue | null;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}

const COMMON_FILE_TYPES = ["PDF", "DOCX", "XLSX", "DOC", "ZIP"];

export function DocumentsSectionEditor({
  draftData,
  onValueChange,
  onFileBrowseUpload,
  isPathUploading,
}: DocumentsSectionEditorProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Examene");
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState("");
  const [sectionSearch, setSectionSearch] = useState("");

  // Extract all documents from draftData
  const allDocuments = useMemo(() => {
    if (!draftData || !isJsonObject(draftData) || !Array.isArray(draftData.documents)) {
      return [] as AdminDocItem[];
    }
    return draftData.documents as unknown as AdminDocItem[];
  }, [draftData]);

  // Extract categories list
  const categories = useMemo(() => {
    const list: string[] = [];
    if (draftData && isJsonObject(draftData) && Array.isArray(draftData.documentCategories)) {
      draftData.documentCategories.forEach((cat) => {
        if (typeof cat === "string" && cat.trim()) {
          list.push(cat.trim());
        }
      });
    }

    const defaultCategories = ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"];
    defaultCategories.forEach((cat) => {
      if (!list.includes(cat)) {
        list.push(cat);
      }
    });

    allDocuments.forEach((doc) => {
      const cat = doc.category?.trim();
      if (cat && !list.includes(cat)) {
        list.push(cat);
      }
    });

    return list;
  }, [draftData, allDocuments]);

  // Ensure selected category is valid
  const effectiveCategory = useMemo(() => {
    if (categories.includes(selectedCategory)) {
      return selectedCategory;
    }
    return categories[0] ?? "Tipizate – Şabloane";
  }, [categories, selectedCategory]);

  // Count documents per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    categories.forEach((cat) => {
      counts[cat] = 0;
    });
    allDocuments.forEach((doc) => {
      const cat = doc.category?.trim() || "Tipizate – Şabloane";
      counts[cat] = (counts[cat] ?? 0) + 1;
    });
    return counts;
  }, [categories, allDocuments]);

  // Documents in the active section
  const sectionDocuments = useMemo(() => {
    const query = sectionSearch.trim().toLowerCase();
    const inSection = allDocuments.filter(
      (doc) => (doc.category?.trim() || "Tipizate – Şabloane") === effectiveCategory
    );

    if (!query) {
      return inSection;
    }

    return inSection.filter(
      (doc) =>
        doc.title.toLowerCase().includes(query) ||
        doc.type.toLowerCase().includes(query)
    );
  }, [allDocuments, effectiveCategory, sectionSearch]);

  // Active document index in global documents array
  const activeDocIndex = useMemo(() => {
    if (!selectedDocId) {
      return -1;
    }
    return allDocuments.findIndex((d) => d.id === selectedDocId);
  }, [allDocuments, selectedDocId]);

  const activeDoc = activeDocIndex !== -1 ? allDocuments[activeDocIndex] : null;

  // Auto-select first doc in section if current selection is invalid
  const resolvedActiveDoc = useMemo(() => {
    if (activeDoc && (activeDoc.category?.trim() || "Tipizate – Şabloane") === effectiveCategory) {
      return activeDoc;
    }
    return sectionDocuments[0] ?? null;
  }, [activeDoc, effectiveCategory, sectionDocuments]);

  // Handlers for sections
  const handleAddSection = () => {
    const trimmed = newSectionName.trim();
    if (!trimmed) {
      return;
    }

    if (!categories.includes(trimmed)) {
      const nextCategories = [...categories, trimmed];
      onValueChange(["documentCategories"], nextCategories as unknown as JsonValue);
    }

    setSelectedCategory(trimmed);
    setIsAddingSection(false);
    setNewSectionName("");
  };

  const handleDeleteSection = (categoryToDelete: string) => {
    if (categories.length <= 1) {
      alert("Trebuie să existe cel puțin o secțiune de documente.");
      return;
    }

    const count = categoryCounts[categoryToDelete] ?? 0;
    const confirmMessage =
      count > 0
        ? `Sigur doriți să ștergeți secțiunea „${categoryToDelete}”?\n\nAceastă secțiune conține ${count} ${
            count === 1 ? "document care va fi de asemenea șters" : "documente care vor fi de asemenea șterse"
          }.`
        : `Sigur doriți să ștergeți secțiunea „${categoryToDelete}”?`;

    if (!confirm(confirmMessage)) {
      return;
    }

    // Remove category from documentCategories
    const nextCategories = categories.filter((c) => c !== categoryToDelete);
    onValueChange(["documentCategories"], nextCategories as unknown as JsonValue);

    // If there were documents in this category, also remove them
    if (count > 0) {
      const nextDocs = allDocuments.filter(
        (doc) => (doc.category?.trim() || "Tipizate – Şabloane") !== categoryToDelete
      );
      onValueChange(["documents"], nextDocs as unknown as JsonValue);

      if (activeDoc && (activeDoc.category?.trim() || "Tipizate – Şabloane") === categoryToDelete) {
        setSelectedDocId(null);
      }
    }

    if (effectiveCategory === categoryToDelete) {
      setSelectedCategory(nextCategories[0] ?? "");
    }
  };

  // Handlers for documents
  const handleAddDocumentToSection = () => {
    const newDocId = `doc-${Date.now()}`;
    const newDoc: AdminDocItem = {
      id: newDocId,
      title: `Document nou (${effectiveCategory})`,
      href: "#",
      type: "PDF",
      category: effectiveCategory,
    };

    const nextDocs = [...allDocuments, newDoc];
    onValueChange(["documents"], nextDocs as unknown as JsonValue);
    setSelectedDocId(newDocId);
  };

  const handleUpdateActiveDocField = (field: keyof AdminDocItem, value: string) => {
    if (!resolvedActiveDoc) {
      return;
    }

    const globalIdx = allDocuments.findIndex((d) => d.id === resolvedActiveDoc.id);
    if (globalIdx === -1) {
      return;
    }

    const nextDocs = allDocuments.map((doc, idx) =>
      idx === globalIdx ? { ...doc, [field]: value } : doc
    );

    onValueChange(["documents"], nextDocs as unknown as JsonValue);
  };

  const handleDeleteActiveDoc = (docId: string) => {
    const target = allDocuments.find((d) => d.id === docId);
    if (!target) {
      return;
    }

    if (!confirm(`Sigur doriți să ștergeți documentul „${target.title}”?`)) {
      return;
    }

    const nextDocs = allDocuments.filter((d) => d.id !== docId);
    onValueChange(["documents"], nextDocs as unknown as JsonValue);

    const remainingInSection = nextDocs.filter(
      (d) => (d.category?.trim() || "Tipizate – Şabloane") === effectiveCategory
    );
    setSelectedDocId(remainingInSection[0]?.id ?? null);
  };

  const isCurrentDocUploading =
    resolvedActiveDoc && activeDocIndex !== -1
      ? isPathUploading(["documents", activeDocIndex, "href"])
      : false;

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";

    if (!file || !resolvedActiveDoc || activeDocIndex === -1) {
      return;
    }

    // Auto-detect extension
    const extension = file.name.split(".").pop()?.toUpperCase();
    if (extension && COMMON_FILE_TYPES.includes(extension)) {
      handleUpdateActiveDocField("type", extension);
    }

    await onFileBrowseUpload(["documents", activeDocIndex, "href"], file);
  };

  return (
    <div className="space-y-6">
      {/* Sections / Categories Navigation Header */}
      <div className="space-y-3 rounded-2xl border border-border bg-background/50 p-4 lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Secțiuni & Categorii Documente</h3>
            <p className="text-sm text-muted-foreground">
              Selectați o secțiune pentru a vizualiza și adăuga documentele asociate, sau creați o secțiune nouă.
            </p>
          </div>
          {!isAddingSection ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setIsAddingSection(true)}
              className="rounded-full"
            >
              <Plus className="mr-1.5 size-4" />
              Adaugă secțiune nouă
            </Button>
          ) : null}
        </div>

        {/* Inline Add Section Form */}
        {isAddingSection ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
            <Input
              value={newSectionName}
              onChange={(e) => setNewSectionName(e.target.value)}
              placeholder="Nume secțiune nouă (ex: Documente Manageriale)..."
              className="h-9 max-w-sm rounded-lg"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSection();
                } else if (e.key === "Escape") {
                  setIsAddingSection(false);
                }
              }}
            />
            <Button size="sm" onClick={handleAddSection}>
              Salvează secțiunea
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsAddingSection(false);
                setNewSectionName("");
              }}
            >
              Anulează
            </Button>
          </div>
        ) : null}

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {categories.map((cat) => {
            const count = categoryCounts[cat] ?? 0;
            const isSelected = effectiveCategory === cat;

            return (
              <div
                key={cat}
                className={cn(
                  "group relative inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                  isSelected
                    ? "border-green-900 bg-green-900 text-white shadow-sm dark:border-green-700 dark:bg-green-700 dark:text-white"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSectionSearch("");
                  }}
                  className="flex items-center gap-2"
                >
                  <span>{cat}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-muted text-foreground"
                    )}
                  >
                    {count}
                  </span>
                </button>

                {categories.length > 1 ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSection(cat);
                    }}
                    title={`Șterge secțiunea ${cat}`}
                    className={cn(
                      "ml-1 rounded-full p-1 transition-colors",
                      isSelected
                        ? "text-white/70 hover:bg-white/20 hover:text-white"
                        : "text-muted-foreground hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950 dark:hover:text-red-400"
                    )}
                  >
                    <X className="size-3" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Section Content Area */}
      <div className="space-y-4">
        {/* Section Header Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/60 p-4">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Documente în secțiunea „{effectiveCategory}”
            </h2>
            <p className="text-xs text-muted-foreground">
              {sectionDocuments.length} {sectionDocuments.length === 1 ? "document" : "documente"} în această secțiune
            </p>
          </div>

          <div className="flex items-center gap-2">
            {categories.length > 1 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDeleteSection(effectiveCategory)}
                className="rounded-xl border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <Trash2 className="mr-1.5 size-3.5" />
                Șterge secțiunea
              </Button>
            ) : null}

            <Button
              type="button"
              size="sm"
              onClick={handleAddDocumentToSection}
              className="rounded-xl shadow-sm"
            >
              <Plus className="mr-2 size-4" />
              Adaugă document în această secțiune
            </Button>
          </div>
        </div>

        {/* Master-Detail Split Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Documents in this section */}
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <Input
                value={sectionSearch}
                onChange={(e) => setSectionSearch(e.target.value)}
                placeholder="Filtrează în această secțiune..."
                className="h-9 rounded-xl text-xs"
              />
              {sectionSearch ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSectionSearch("")}
                  className="h-9 px-2 text-xs"
                >
                  Resetează
                </Button>
              ) : null}
            </div>

            <div className="max-h-[580px] space-y-2 overflow-y-auto pr-1">
              {sectionDocuments.length > 0 ? (
                sectionDocuments.map((doc) => {
                  const isSelected = resolvedActiveDoc?.id === doc.id;
                  const hasFile = doc.href && doc.href !== "#";

                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDocId(doc.id)}
                      className={cn(
                        "group cursor-pointer rounded-xl border p-3 transition-all duration-200",
                        isSelected
                          ? "border-green-800 bg-green-50/60 shadow-sm dark:border-green-600 dark:bg-green-950/30"
                          : "border-border bg-card/60 hover:border-border/80 hover:bg-card"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-background border text-xs">
                            <FileText className="size-3.5 text-muted-foreground" />
                          </span>
                          <div className="min-w-0 space-y-1">
                            <p className="line-clamp-2 text-xs font-semibold text-foreground">
                              {doc.title}
                            </p>
                            <div className="flex items-center gap-1.5">
                              <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-bold uppercase">
                                {doc.type}
                              </Badge>
                              {hasFile ? (
                                <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                  Fișier atașat
                                </span>
                              ) : (
                                <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                  Fără fișier
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteActiveDoc(doc.id);
                          }}
                          className="size-7 shrink-0 text-muted-foreground opacity-60 hover:bg-red-100 hover:text-red-700 group-hover:opacity-100 dark:hover:bg-red-950 dark:hover:text-red-400"
                          title="Șterge document"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-xl border border-dashed border-border p-6 text-center">
                  <p className="text-xs font-medium text-muted-foreground">
                    Nu există documente în secțiunea „{effectiveCategory}”.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddDocumentToSection}
                    className="mt-3 rounded-lg text-xs"
                  >
                    <Plus className="mr-1.5 size-3.5" />
                    Adaugă primul document
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Edit selected document */}
          <div className="lg:col-span-7">
            {resolvedActiveDoc ? (
              <Card className="rounded-2xl border-border bg-card/60 p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-border/70 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Editare Document
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      ID: <span className="font-mono text-foreground">{resolvedActiveDoc.id}</span>
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteActiveDoc(resolvedActiveDoc.id)}
                    className="h-8 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="mr-1.5 size-3.5" />
                    Șterge document
                  </Button>
                </div>

                <div className="mt-4 space-y-4 text-sm">
                  {/* Title */}
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Titlu Document
                    </span>
                    <Input
                      value={resolvedActiveDoc.title}
                      onChange={(e) => handleUpdateActiveDocField("title", e.target.value)}
                      placeholder="ex: Calendar Bacalaureat 2026..."
                      className="rounded-xl shadow-sm"
                    />
                  </label>

                  {/* Section / Category Dropdown */}
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Secțiune / Categorie
                    </span>
                    <select
                      value={resolvedActiveDoc.category || effectiveCategory}
                      onChange={(e) => {
                        const newCat = e.target.value;
                        handleUpdateActiveDocField("category", newCat);
                        setSelectedCategory(newCat);
                      }}
                      className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm shadow-sm"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-muted-foreground">
                      Schimbarea categoriei va muta automat documentul în secțiunea respectivă.
                    </span>
                  </label>

                  {/* Type */}
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Tip fișier / Format
                    </span>
                    <div className="flex gap-2">
                      <select
                        value={COMMON_FILE_TYPES.includes(resolvedActiveDoc.type) ? resolvedActiveDoc.type : "ALTUL"}
                        onChange={(e) => {
                          if (e.target.value !== "ALTUL") {
                            handleUpdateActiveDocField("type", e.target.value);
                          }
                        }}
                        className="h-10 w-36 rounded-xl border border-border bg-background px-3 text-sm shadow-sm"
                      >
                        {COMMON_FILE_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                        <option value="ALTUL">Altul...</option>
                      </select>
                      <Input
                        value={resolvedActiveDoc.type}
                        onChange={(e) => handleUpdateActiveDocField("type", e.target.value.toUpperCase())}
                        placeholder="Format (PDF, DOCX...)"
                        className="rounded-xl shadow-sm uppercase"
                      />
                    </div>
                  </label>

                  {/* File Upload & URL */}
                  <div className="space-y-2">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Cale fișier / Link descărcare
                      </span>
                      <Input
                        value={resolvedActiveDoc.href}
                        onChange={(e) => handleUpdateActiveDocField("href", e.target.value)}
                        placeholder="ex: /documents/regulament.pdf sau link extern..."
                        className="rounded-xl shadow-sm font-mono text-xs"
                      />
                    </label>

                    {/* Upload button box */}
                    <div className="rounded-xl border border-dashed border-border bg-background/50 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Upload className="size-4 text-muted-foreground" />
                          <span className="text-xs font-medium text-muted-foreground">
                            Încarcă fișier de pe calculator direct pe server
                          </span>
                        </div>
                        <label className="cursor-pointer">
                          <Input
                            type="file"
                            accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            className="hidden"
                            disabled={isCurrentDocUploading}
                            onChange={handleFileUpload}
                          />
                          <span className="inline-flex items-center rounded-lg bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground hover:bg-secondary/80">
                            {isCurrentDocUploading ? "Se încarcă..." : "Alege fișier..."}
                          </span>
                        </label>
                      </div>
                    </div>

                    {resolvedActiveDoc.href && resolvedActiveDoc.href !== "#" ? (
                      <div className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                        <span>Fișier asociat activ:</span>
                        <Link
                          href={resolvedActiveDoc.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-green-800 hover:underline dark:text-green-400"
                        >
                          Testează descărcarea
                          <ArrowUpRight className="size-3" />
                        </Link>
                      </div>
                    ) : (
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        Fișierul nu a fost încă încărcat. Pe site va apărea cu starea „Disponibil în curând”.
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="flex flex-col items-center justify-center gap-2 rounded-2xl border-dashed border-border p-12 text-center">
                <FileText className="size-8 text-muted-foreground" />
                <p className="text-sm font-semibold text-foreground">
                  Niciun document selectat
                </p>
                <p className="text-xs text-muted-foreground">
                  Selectați un document din stânga pentru editare sau adăugați unul nou în secțiunea „{effectiveCategory}”.
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
