"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  isJsonObject,
  type JsonValue,
  type PathSegment,
} from "@/lib/admin-editor";
import type { MagazineIssue } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MagazineSectionEditorProps {
  draftData: JsonValue | null;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}

export function MagazineSectionEditor({
  draftData,
  onValueChange,
  onFileBrowseUpload,
  isPathUploading,
}: MagazineSectionEditorProps) {
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const magazineIssues = useMemo(() => {
    if (!draftData || !isJsonObject(draftData) || !Array.isArray(draftData.magazineIssues)) {
      return [] as MagazineIssue[];
    }
    return draftData.magazineIssues as unknown as MagazineIssue[];
  }, [draftData]);

  // Set default selection if none selected
  const activeIssue = useMemo(() => {
    if (selectedIssueId) {
      const found = magazineIssues.find((m) => m.id === selectedIssueId);
      if (found) return found;
    }
    return magazineIssues[0] || null;
  }, [magazineIssues, selectedIssueId]);

  const activeIndex = useMemo(() => {
    if (!activeIssue) return -1;
    return magazineIssues.findIndex((m) => m.id === activeIssue.id);
  }, [magazineIssues, activeIssue]);

  const filteredIssues = useMemo(() => {
    if (!searchQuery.trim()) return magazineIssues;
    const q = searchQuery.toLowerCase().trim();
    return magazineIssues.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.schoolYear && m.schoolYear.toLowerCase().includes(q)) ||
        (m.editorialTeam && m.editorialTeam.toLowerCase().includes(q)) ||
        (m.description && m.description.toLowerCase().includes(q))
    );
  }, [magazineIssues, searchQuery]);

  const handleFieldChange = (field: keyof MagazineIssue, value: string) => {
    if (activeIndex === -1) return;
    const updated = [...magazineIssues];
    updated[activeIndex] = {
      ...updated[activeIndex],
      [field]: value,
    };
    onValueChange(["magazineIssues"], updated as unknown as JsonValue);
  };

  const handleAddIssue = () => {
    const newId = `revista-${Date.now()}`;
    const newIssue: MagazineIssue = {
      id: newId,
      title: `Revista Liceului - Ediția ${magazineIssues.length + 1}`,
      schoolYear: "2025 - 2026",
      cover: "",
      pdfUrl: "",
      editorialTeam: "Coordonatori: Prof. ...\nRedactor-șef: ... (clasa ...)\nRedacție: ...\nGrafică și Tehnoredactare: ...",
    };

    const updated = [newIssue, ...magazineIssues];
    onValueChange(["magazineIssues"], updated as unknown as JsonValue);
    setSelectedIssueId(newId);
  };

  const handleDeleteIssue = (idToDelete: string) => {
    const target = magazineIssues.find((m) => m.id === idToDelete);
    const confirmMsg = `Sigur doriți să ștergeți ediția "${target?.title || idToDelete}"?`;
    if (!window.confirm(confirmMsg)) return;

    const updated = magazineIssues.filter((m) => m.id !== idToDelete);
    onValueChange(["magazineIssues"], updated as unknown as JsonValue);

    if (selectedIssueId === idToDelete) {
      setSelectedIssueId(updated[0]?.id || null);
    }
  };

  const handleMoveIssue = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= magazineIssues.length) return;

    const updated = [...magazineIssues];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    onValueChange(["magazineIssues"], updated as unknown as JsonValue);
  };

  const handleUploadPdf = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || activeIndex === -1) return;
    await onFileBrowseUpload(["magazineIssues", activeIndex, "pdfUrl"], file);
    e.target.value = "";
  };

  const isPdfUploading = activeIndex !== -1 && isPathUploading(["magazineIssues", activeIndex, "pdfUrl"]);

  return (
    <div className="space-y-6">
      {/* Header card with action buttons */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold tracking-tight">Revista Liceului</h2>
              <Badge variant="secondary" className="text-xs">
                {magazineIssues.length} {magazineIssues.length === 1 ? "ediție" : "ediții"}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Gestionați edițiile revistei școlii, coperțile, echipele redacționale și fișierele PDF cu vizualizare interactivă tip răsfoire carte.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/revista" target="_blank">
              <Button type="button" variant="outline" size="sm" className="gap-1.5">
                <ArrowUpRight className="h-4 w-4" />
                Deschide pagina Revistei
              </Button>
            </Link>
            <Button
              type="button"
              size="sm"
              onClick={handleAddIssue}
              className="gap-1.5 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Adaugă o ediție nouă
            </Button>
          </div>
        </div>
      </Card>

      {/* Main content grid: sidebar list of editions + active edition editor */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Editions list / sidebar */}
        <div className="space-y-3 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Ediții disponibile
            </span>
            <span className="text-xs text-muted-foreground">
              {filteredIssues.length} afișate
            </span>
          </div>

          <Input
            value={searchQuery}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            placeholder="Caută ediție după titlu sau an..."
            className="h-9 text-xs"
          />

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredIssues.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Nu s-a găsit nicio ediție.
              </div>
            ) : (
              filteredIssues.map((issue, idx) => {
                const isSelected = activeIssue?.id === issue.id;
                const realIndex = magazineIssues.findIndex((m) => m.id === issue.id);

                return (
                  <div
                    key={issue.id}
                    onClick={() => setSelectedIssueId(issue.id)}
                    className={cn(
                      "group relative flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-all",
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                        : "border-border/70 hover:border-border hover:bg-muted/40"
                    )}
                  >
                    {/* Thumbnail preview */}
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-md border border-border/80 bg-muted">
                      {issue.cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={issue.cover}
                          alt={issue.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <BookOpen className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {issue.schoolYear && (
                          <Badge variant="outline" className="h-4 px-1.5 text-[10px] font-medium">
                            {issue.schoolYear}
                          </Badge>
                        )}
                        {issue.pdfUrl ? (
                          <Badge variant="secondary" className="h-4 px-1.5 text-[9px] text-emerald-600 dark:text-emerald-400">
                            PDF OK
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="h-4 px-1.5 text-[9px] text-amber-600 dark:text-amber-400">
                            Fără PDF
                          </Badge>
                        )}
                      </div>
                      <h4 className="mt-1 line-clamp-2 text-xs font-semibold leading-tight text-foreground">
                        {issue.title || "Ediție fără titlu"}
                      </h4>
                      {issue.editorialTeam && (
                        <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                          {issue.editorialTeam}
                        </p>
                      )}
                    </div>

                    {/* Order buttons */}
                    <div className="flex flex-col gap-0.5 opacity-60 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveIssue(realIndex, "up");
                        }}
                        disabled={realIndex === 0}
                        className="rounded p-1 hover:bg-muted disabled:opacity-30"
                        title="Mută mai sus"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveIssue(realIndex, "down");
                        }}
                        disabled={realIndex === magazineIssues.length - 1}
                        className="rounded p-1 hover:bg-muted disabled:opacity-30"
                        title="Mută mai jos"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Active issue editor form */}
        <div className="lg:col-span-8">
          {activeIssue && activeIndex !== -1 ? (
            <Card className="p-5 sm:p-6 space-y-6">
              <div className="flex items-start justify-between gap-3 border-b pb-4">
                <div>
                  <Badge variant="outline" className="mb-1 text-xs">
                    Ediția #{activeIndex + 1}
                  </Badge>
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    Editare: {activeIssue.title || "Ediție nouă"}
                  </h3>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteIssue(activeIssue.id)}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive gap-1 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Șterge ediția
                </Button>
              </div>

              <div className="space-y-5">
                {/* Title & School Year */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-semibold text-foreground">
                      Titlu ediție <span className="text-destructive">*</span>
                    </label>
                    <Input
                      value={activeIssue.title}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        handleFieldChange("title", e.target.value)
                      }
                      placeholder="Ex: Revista Cantacuzino - Numărul 15"
                      className="text-sm font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      An școlar
                    </label>
                    <Input
                      value={activeIssue.schoolYear || ""}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        handleFieldChange("schoolYear", e.target.value)
                      }
                      placeholder="Ex: 2025 - 2026"
                      className="text-sm"
                    />
                  </div>
                </div>

                {/* PDF URL + Upload */}
                <div className="space-y-2 rounded-xl border border-border/80 bg-muted/20 p-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      Fișier PDF revistă (utilizat pentru răsfoire carte) <span className="text-destructive">*</span>
                    </label>
                    {activeIssue.pdfUrl && activeIssue.pdfUrl !== "#" && (
                      <a
                        href={activeIssue.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-primary hover:underline flex items-center gap-0.5"
                      >
                        Testează PDF <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <Input
                        value={activeIssue.pdfUrl}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          handleFieldChange("pdfUrl", e.target.value)
                        }
                        placeholder="Cale PDF (ex: /documents/revista-nr12.pdf sau URL extern)"
                        className="text-xs"
                      />
                    </div>

                    <label className="relative cursor-pointer">
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleUploadPdf}
                        disabled={isPdfUploading}
                        className="sr-only"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={isPdfUploading}
                        className="gap-1.5 text-xs pointer-events-none"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {isPdfUploading ? "Se încarcă PDF..." : "Încarcă fișier PDF"}
                      </Button>
                    </label>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Vizualizatorul interactiv va converti automat paginile PDF-ului în pagini de carte cu efect de întoarcere a filelor (flipbook).
                  </p>
                </div>

                {/* Editorial Team */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-muted-foreground" />
                      Componența Redacției
                    </label>
                    <span className="text-[11px] text-muted-foreground">
                      Caseta tehnică a revistei
                    </span>
                  </div>
                  <Textarea
                    rows={4}
                    value={activeIssue.editorialTeam || ""}
                    onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                      handleFieldChange("editorialTeam", e.target.value)
                    }
                    placeholder="Ex: Coordonatori: Prof. Elena Popescu, Prof. Radu Ionescu&#10;Redactor-șef: Andrei Ionescu (clasa a XII-a A)&#10;Redacție: Maria Radu, David Stan, Teodora Enache&#10;Grafică și Tehnoredactare: Matei Dumitrescu"
                    className="text-xs leading-relaxed"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Introduceți profesorii coordonatori, redactorul-șef, elevii redactori și echipa tehnică / grafică a acestei ediții.
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
              <BookOpen className="h-10 w-10 stroke-1 text-muted-foreground/50 mb-3" />
              <p className="text-sm font-medium">Selectați o ediție din lista din stânga pentru a o edita.</p>
              <Button
                type="button"
                size="sm"
                onClick={handleAddIssue}
                className="mt-4 gap-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Adaugă prima ediție
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
