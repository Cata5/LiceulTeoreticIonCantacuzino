"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronLeft,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  FolderKanban,
  GripVertical,
  Image as ImageIcon,
  Images,
  Layers,
  Plus,
  Search,
  Sliders,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProjectItem } from "@/lib/types";
import type { JsonValue, PathSegment } from "@/lib/admin-editor";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";

interface ProjectsManagerEditorProps {
  draftData: JsonValue | null;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onFileBrowseUpload?: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading?: (path: PathSegment[]) => boolean;
}

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getCookieValue(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&")}=([^;]*)`)
  );

  return match ? decodeURIComponent(match[1]) : null;
}

export function ProjectsManagerEditor({
  draftData,
  onValueChange,
  onFileBrowseUpload,
  isPathUploading,
}: ProjectsManagerEditorProps) {
  const projects = useMemo(() => {
    if (Array.isArray(draftData)) {
      return draftData as unknown as ProjectItem[];
    }
    return [];
  }, [draftData]);

  // View & Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterGallery, setFilterGallery] = useState<"all" | "with-gallery" | "no-gallery">("all");
  const [selectedProjectIndex, setSelectedProjectIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"info" | "gallery" | "description">("info");

  // Local inputs
  const [singleImageUrl, setSingleImageUrl] = useState("");
  const [bulkUrlsText, setBulkUrlsText] = useState("");
  const [showBulkInput, setShowBulkInput] = useState(false);
  const [newTagInput, setNewTagInput] = useState("");
  const [newParagraphInput, setNewParagraphInput] = useState("");
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Drag & drop state for gallery images
  const [draggedGalleryIdx, setDraggedGalleryIdx] = useState<number | null>(null);
  const [dragOverGalleryIdx, setDragOverGalleryIdx] = useState<number | null>(null);

  // Drag & drop state for project cards
  const [draggedProjectIdx, setDraggedProjectIdx] = useState<number | null>(null);
  const [dragOverProjectIdx, setDragOverProjectIdx] = useState<number | null>(null);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.map((proj, originalIndex) => ({ proj, originalIndex })).filter(({ proj }) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q.length === 0 ||
        proj.title.toLowerCase().includes(q) ||
        proj.summary.toLowerCase().includes(q) ||
        proj.period.toLowerCase().includes(q) ||
        (Array.isArray(proj.tags) && proj.tags.some((t) => t.toLowerCase().includes(q)));

      if (!matchesSearch) return false;

      const hasGal = Boolean(proj.hasGallery && Array.isArray(proj.gallery) && proj.gallery.length > 0);
      if (filterGallery === "with-gallery") return hasGal;
      if (filterGallery === "no-gallery") return !hasGal;
      return true;
    });
  }, [projects, searchQuery, filterGallery]);

  const selectedProject = selectedProjectIndex !== null ? projects[selectedProjectIndex] : null;

  // Helper to update selected project
  const updateProject = (index: number, changes: Partial<ProjectItem>) => {
    const updated = projects.map((item, idx) => {
      if (idx === index) {
        return {
          ...item,
          ...changes,
        };
      }
      return item;
    });
    onValueChange([], updated as unknown as JsonValue);
  };

  // Add new project
  const handleAddNewProject = () => {
    const nextId = `proiect-${Date.now()}`;
    const nextIndex = projects.length + 1;
    const newProj: ProjectItem = {
      id: nextId,
      slug: `proiect-nou-${nextIndex}`,
      title: `Proiect Nou ${nextIndex}`,
      summary: "Scurt rezumat al proiectului...",
      description: ["Primul paragraf al descrierii noului proiect."],
      image: "/images/transparent.svg",
      tags: ["Educație"],
      period: `${new Date().getFullYear()} - prezent`,
      link: "",
      linkText: "Vezi detalii",
      hasGallery: false,
      gallery: [],
    };
    const updated = [...projects, newProj];
    onValueChange([], updated as unknown as JsonValue);
    setSelectedProjectIndex(projects.length);
    setActiveTab("info");
  };

  // Delete project
  const handleDeleteProject = (index: number) => {
    if (!window.confirm(`Sigur doriți să ștergeți proiectul „${projects[index]?.title}”?`)) {
      return;
    }
    const updated = projects.filter((_, idx) => idx !== index);
    onValueChange([], updated as unknown as JsonValue);
    if (selectedProjectIndex === index) {
      setSelectedProjectIndex(null);
    } else if (selectedProjectIndex !== null && selectedProjectIndex > index) {
      setSelectedProjectIndex(selectedProjectIndex - 1);
    }
  };

  // Add single image to gallery
  const handleAddSingleGalleryImage = () => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const url = singleImageUrl.trim();
    if (!url) return;

    const currentGallery = Array.isArray(selectedProject.gallery) ? selectedProject.gallery : [];
    const nextGallery = [...currentGallery, url];
    updateProject(selectedProjectIndex, {
      gallery: nextGallery,
      hasGallery: true,
    });
    setSingleImageUrl("");
  };

  // Bulk add image URLs
  const handleBulkAddGalleryImages = () => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const rawLines = bulkUrlsText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 5);

    if (rawLines.length === 0) return;

    const currentGallery = Array.isArray(selectedProject.gallery) ? selectedProject.gallery : [];
    const nextGallery = [...currentGallery, ...rawLines];
    updateProject(selectedProjectIndex, {
      gallery: nextGallery,
      hasGallery: true,
    });
    setBulkUrlsText("");
    setShowBulkInput(false);
  };

  // Upload multiple images to gallery via file selection
  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    e.target.value = "";

    setUploadError(null);
    setIsUploadingGallery(true);
    setUploadProgress(`Se pregătește încărcarea a ${files.length} ${files.length === 1 ? "imagine" : "imagini"}...`);

    const csrfToken = getCookieValue("admin_csrf");
    const uploadedUrls: string[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadProgress(`Se încarcă imaginea ${i + 1} din ${files.length} (${file.name})...`);

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("entity", "projects");

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
          credentials: "same-origin",
          headers: {
            ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
          },
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error || `Eroare HTTP ${res.status}`);
        }

        const json = await res.json();
        if (json.url) {
          uploadedUrls.push(json.url);
        }
      } catch (err: any) {
        errors.push(`${file.name}: ${err.message || "Eroare la încărcare"}`);
      }
    }

    if (uploadedUrls.length > 0) {
      const currentGallery = Array.isArray(selectedProject.gallery) ? selectedProject.gallery : [];
      updateProject(selectedProjectIndex, {
        gallery: [...currentGallery, ...uploadedUrls],
        hasGallery: true,
      });
    }

    if (errors.length > 0) {
      setUploadError(
        `Eroare la ${errors.length} fișiere (${errors.slice(0, 3).join("; ")}${
          errors.length > 3 ? "..." : ""
        })`
      );
    }

    setIsUploadingGallery(false);
    setUploadProgress(null);
  };

  // Remove image from gallery
  const handleRemoveGalleryImage = (imgIdx: number) => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const currentGallery = Array.isArray(selectedProject.gallery) ? selectedProject.gallery : [];
    const nextGallery = currentGallery.filter((_, idx) => idx !== imgIdx);
    updateProject(selectedProjectIndex, {
      gallery: nextGallery,
    });
  };

  // Move gallery image order (fallback buttons)
  const handleMoveGalleryImage = (imgIdx: number, direction: "up" | "down") => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const currentGallery = Array.isArray(selectedProject.gallery) ? [...selectedProject.gallery] : [];
    const targetIdx = direction === "up" ? imgIdx - 1 : imgIdx + 1;
    if (targetIdx < 0 || targetIdx >= currentGallery.length) return;

    const temp = currentGallery[imgIdx];
    currentGallery[imgIdx] = currentGallery[targetIdx];
    currentGallery[targetIdx] = temp;

    updateProject(selectedProjectIndex, {
      gallery: currentGallery,
    });
  };

  // Drag & drop handlers for gallery images
  const handleGalleryDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
    setDraggedGalleryIdx(index);
  };

  const handleGalleryDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverGalleryIdx !== index) {
      setDragOverGalleryIdx(index);
    }
  };

  const handleGalleryDrop = (e: React.DragEvent, toIdx: number) => {
    e.preventDefault();
    const fromIdx = draggedGalleryIdx;
    setDraggedGalleryIdx(null);
    setDragOverGalleryIdx(null);

    if (fromIdx === null || fromIdx === toIdx || !selectedProject || selectedProjectIndex === null) return;

    const currentGallery = Array.isArray(selectedProject.gallery) ? [...selectedProject.gallery] : [];
    const [moved] = currentGallery.splice(fromIdx, 1);
    currentGallery.splice(toIdx, 0, moved);

    updateProject(selectedProjectIndex, {
      gallery: currentGallery,
    });
  };

  const handleGalleryDragEnd = () => {
    setDraggedGalleryIdx(null);
    setDragOverGalleryIdx(null);
  };

  // Drag & drop handlers for project cards
  const handleProjectDragStart = (e: React.DragEvent, originalIndex: number) => {
    if (searchQuery.trim() || filterGallery !== "all") return;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(originalIndex));
    setDraggedProjectIdx(originalIndex);
  };

  const handleProjectDragOver = (e: React.DragEvent, originalIndex: number) => {
    if (searchQuery.trim() || filterGallery !== "all") return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverProjectIdx !== originalIndex) {
      setDragOverProjectIdx(originalIndex);
    }
  };

  const handleProjectDrop = (e: React.DragEvent, toIdx: number) => {
    e.preventDefault();
    const fromIdx = draggedProjectIdx;
    setDraggedProjectIdx(null);
    setDragOverProjectIdx(null);

    if (fromIdx === null || fromIdx === toIdx) return;

    const updated = [...projects];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);

    onValueChange([], updated as unknown as JsonValue);

    if (selectedProjectIndex === fromIdx) {
      setSelectedProjectIndex(toIdx);
    } else if (selectedProjectIndex !== null) {
      if (fromIdx < toIdx && selectedProjectIndex > fromIdx && selectedProjectIndex <= toIdx) {
        setSelectedProjectIndex(selectedProjectIndex - 1);
      } else if (fromIdx > toIdx && selectedProjectIndex >= toIdx && selectedProjectIndex < fromIdx) {
        setSelectedProjectIndex(selectedProjectIndex + 1);
      }
    }
  };

  const handleProjectDragEnd = () => {
    setDraggedProjectIdx(null);
    setDragOverProjectIdx(null);
  };

  // Tag management
  const handleAddTag = () => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const tag = newTagInput.trim();
    if (!tag) return;
    const currentTags = Array.isArray(selectedProject.tags) ? selectedProject.tags : [];
    if (!currentTags.includes(tag)) {
      updateProject(selectedProjectIndex, {
        tags: [...currentTags, tag],
      });
    }
    setNewTagInput("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const currentTags = Array.isArray(selectedProject.tags) ? selectedProject.tags : [];
    updateProject(selectedProjectIndex, {
      tags: currentTags.filter((t) => t !== tagToRemove),
    });
  };

  // Paragraphs management
  const handleAddParagraph = () => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const p = newParagraphInput.trim();
    if (!p) return;
    const currentDesc = Array.isArray(selectedProject.description) ? selectedProject.description : [];
    updateProject(selectedProjectIndex, {
      description: [...currentDesc, p],
    });
    setNewParagraphInput("");
  };

  const handleUpdateParagraph = (pIdx: number, val: string) => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const currentDesc = Array.isArray(selectedProject.description) ? [...selectedProject.description] : [];
    currentDesc[pIdx] = val;
    updateProject(selectedProjectIndex, {
      description: currentDesc,
    });
  };

  const handleRemoveParagraph = (pIdx: number) => {
    if (!selectedProject || selectedProjectIndex === null) return;
    const currentDesc = Array.isArray(selectedProject.description) ? selectedProject.description : [];
    updateProject(selectedProjectIndex, {
      description: currentDesc.filter((_, idx) => idx !== pIdx),
    });
  };

  // Counts
  const totalCount = projects.length;
  const withGalleryCount = projects.filter((p) => p.hasGallery && Array.isArray(p.gallery) && p.gallery.length > 0).length;
  const noGalleryCount = totalCount - withGalleryCount;

  return (
    <div className="space-y-6">
      {/* TOP HEADER & CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
            <FolderKanban className="size-4" />
            <span>Management Proiecte Școlare</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Proiecte & Inițiative Educaționale
          </h2>
          <p className="text-xs text-muted-foreground">
            {totalCount} {totalCount === 1 ? "proiect înregistrat" : "proiecte înregistrate"} • {withGalleryCount} cu galerie foto activă
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            onClick={handleAddNewProject}
            className="rounded-xl font-semibold gap-2 shadow-xs"
          >
            <Plus className="size-4" />
            Adaugă Proiect Nou
          </Button>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Caută după titlu, tag, an..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 rounded-xl"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <Button
            variant={filterGallery === "all" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilterGallery("all")}
            className="rounded-xl text-xs h-8 font-medium"
          >
            Toate ({totalCount})
          </Button>
          <Button
            variant={filterGallery === "with-gallery" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilterGallery("with-gallery")}
            className="rounded-xl text-xs h-8 font-medium gap-1 text-emerald-600 dark:text-emerald-400"
          >
            <Images className="size-3.5" />
            Cu galerie ({withGalleryCount})
          </Button>
          <Button
            variant={filterGallery === "no-gallery" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setFilterGallery("no-gallery")}
            className="rounded-xl text-xs h-8 font-medium"
          >
            Fără galerie ({noGalleryCount})
          </Button>
        </div>
      </div>

      {/* MAIN TWO-COLUMN OR SINGLE VIEW */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: PROJECT CARDS LIST */}
        <div className={selectedProject ? "lg:col-span-5 space-y-3" : "lg:col-span-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3"}>
          {filteredProjects.length === 0 ? (
            <Card className="p-8 text-center rounded-2xl border-dashed col-span-full">
              <p className="text-sm text-muted-foreground">Nu s-a găsit niciun proiect conform căutării.</p>
            </Card>
          ) : (
            filteredProjects.map(({ proj, originalIndex }) => {
              const isSelected = selectedProjectIndex === originalIndex;
              const hasGal = Boolean(proj.hasGallery && Array.isArray(proj.gallery) && proj.gallery.length > 0);
              const galCount = Array.isArray(proj.gallery) ? proj.gallery.length : 0;
              const canDragProjects = !searchQuery.trim() && filterGallery === "all";

              return (
                <Card
                  key={proj.id || originalIndex}
                  draggable={canDragProjects}
                  onDragStart={(e) => handleProjectDragStart(e, originalIndex)}
                  onDragOver={(e) => handleProjectDragOver(e, originalIndex)}
                  onDrop={(e) => handleProjectDrop(e, originalIndex)}
                  onDragEnd={handleProjectDragEnd}
                  onClick={() => {
                    setSelectedProjectIndex(originalIndex);
                    setActiveTab("info");
                  }}
                  className={`cursor-pointer rounded-2xl border transition-all duration-200 p-4 ${
                    draggedProjectIdx === originalIndex
                      ? "opacity-30 scale-95 border-dashed border-primary"
                      : dragOverProjectIdx === originalIndex
                      ? "ring-2 ring-primary border-primary scale-[1.02] shadow-md"
                      : isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-md"
                      : "border-border hover:border-primary/40 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {canDragProjects && (
                      <div
                        className="opacity-30 hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing shrink-0"
                        title="Trage pentru a reordona proiectul"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <GripVertical className="size-4 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex flex-1 gap-3.5 min-w-0">
                    {/* Thumbnail */}
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted/30">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveRuntimeAssetPath(proj.image)}
                        alt={proj.title}
                        className="size-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/images/transparent.svg";
                        }}
                      />
                    </div>

                    {/* Meta */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            {proj.period}
                          </span>
                          {hasGal ? (
                            <Badge className="rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] px-1.5 py-0">
                              📷 {galCount} imagini
                            </Badge>
                          ) : proj.hasGallery ? (
                            <Badge className="rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] px-1.5 py-0">
                              Galerie goală
                            </Badge>
                          ) : (
                            <span className="text-[10px] text-muted-foreground/70">
                              Fără galerie
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-sm text-foreground line-clamp-1 mt-0.5">
                          {proj.title}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {proj.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50 text-[11px]">
                        <span className="text-xs text-primary font-medium">
                          {isSelected ? "Selectat pentru editare" : "Apasă pentru editare"}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/proiecte/${proj.slug}`}
                            target="_blank"
                            onClick={(e) => e.stopPropagation()}
                            className="text-muted-foreground hover:text-primary transition-colors p-1"
                            title="Deschide pagina publică"
                          >
                            <ExternalLink className="size-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteProject(originalIndex);
                            }}
                            className="text-muted-foreground hover:text-red-500 transition-colors p-1"
                            title="Șterge proiectul"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* RIGHT COLUMN: DETAILED PROJECT EDITOR */}
        {selectedProject && selectedProjectIndex !== null && (
          <div className="lg:col-span-7 space-y-4">
            <Card className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-6">
              {/* Header inside editor */}
              <div className="flex items-start justify-between gap-3 border-b border-border/70 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs font-semibold">
                      Editare Proiect #{selectedProjectIndex + 1}
                    </Badge>
                    <Link
                      href={`/proiecte/${selectedProject.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      Vezi pagina publică <ArrowUpRight className="size-3" />
                    </Link>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mt-1">
                    {selectedProject.title || "Proiect fără titlu"}
                  </h3>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedProjectIndex(null)}
                  className="rounded-xl text-xs gap-1"
                >
                  <X className="size-4" /> Închide
                </Button>
              </div>

              {/* TABS NAVIGATION */}
              <div className="flex items-center gap-2 border-b border-border/70 pb-2">
                <Button
                  variant={activeTab === "info" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab("info")}
                  className="rounded-xl text-xs font-semibold gap-1.5"
                >
                  <FileText className="size-3.5" /> Informații Generale
                </Button>
                <Button
                  variant={activeTab === "gallery" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab("gallery")}
                  className="rounded-xl text-xs font-semibold gap-1.5"
                >
                  <Images className="size-3.5" /> Galerie Foto
                  {selectedProject.hasGallery && selectedProject.gallery?.length ? (
                    <span className="ml-1 rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
                      {selectedProject.gallery.length}
                    </span>
                  ) : null}
                </Button>
                <Button
                  variant={activeTab === "description" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab("description")}
                  className="rounded-xl text-xs font-semibold gap-1.5"
                >
                  <Layers className="size-3.5" /> Paragrafe Descriere ({selectedProject.description?.length || 0})
                </Button>
              </div>

              {/* TAB 1: GENERAL INFO */}
              {activeTab === "info" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Titlu Proiect
                    </label>
                    <Input
                      value={selectedProject.title}
                      onChange={(e) => {
                        const newTitle = e.target.value;
                        updateProject(selectedProjectIndex, {
                          title: newTitle,
                          slug: selectedProject.slug.startsWith("proiect-") ? slugify(newTitle) : selectedProject.slug,
                        });
                      }}
                      className="mt-1 h-10 rounded-xl"
                      placeholder="ex: SmartLab STEM - Educație digitală"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Identificator URL (Slug)
                      </label>
                      <Input
                        value={selectedProject.slug}
                        onChange={(e) => updateProject(selectedProjectIndex, { slug: slugify(e.target.value) })}
                        className="mt-1 h-9 rounded-xl font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Perioadă Desfășurare
                      </label>
                      <Input
                        value={selectedProject.period}
                        onChange={(e) => updateProject(selectedProjectIndex, { period: e.target.value })}
                        className="mt-1 h-9 rounded-xl"
                        placeholder="ex: 2025 - prezent, sau Octombrie 2019"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Rezumat Scurt (Summary)
                    </label>
                    <textarea
                      value={selectedProject.summary}
                      onChange={(e) => updateProject(selectedProjectIndex, { summary: e.target.value })}
                      className="mt-1 w-full min-h-20 rounded-xl border border-border bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      placeholder="Descrierea succintă afișată pe pagina de listare..."
                    />
                  </div>

                  {/* Featured Image */}
                  <div className="space-y-2 rounded-2xl border border-border bg-background/50 p-4">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Imagine Principală (Copertă)
                    </label>
                    <div className="flex gap-4 items-start">
                      <div className="relative size-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted/40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveRuntimeAssetPath(selectedProject.image)}
                          alt={selectedProject.title}
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="flex-1 space-y-2">
                        <Input
                          value={selectedProject.image}
                          onChange={(e) => updateProject(selectedProjectIndex, { image: e.target.value })}
                          placeholder="https://... sau /images/..."
                          className="h-9 rounded-xl text-xs"
                        />
                        <div className="flex items-center gap-2">
                          <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                            <Upload className="size-3.5" />
                            Încarcă imagine de pe computer
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                e.target.value = "";
                                if (!file) return;
                                const csrfToken = getCookieValue("admin_csrf");
                                const formData = new FormData();
                                formData.append("file", file);
                                formData.append("entity", "projects");
                                try {
                                  const res = await fetch("/api/admin/upload", {
                                    method: "POST",
                                    body: formData,
                                    credentials: "same-origin",
                                    headers: {
                                      ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
                                    },
                                  });
                                  if (res.ok) {
                                    const json = await res.json();
                                    if (json.url) updateProject(selectedProjectIndex, { image: json.url });
                                  } else {
                                    const err = await res.json().catch(() => ({}));
                                    alert(err.error || "Eroare la încărcarea imaginii de copertă.");
                                  }
                                } catch {
                                  alert("Eroare de rețea la încărcarea imaginii.");
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* External Link */}
                  <div className="grid gap-3 sm:grid-cols-2 rounded-2xl border border-border bg-background/50 p-4">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Link Extern (URL)
                      </label>
                      <Input
                        value={selectedProject.link || ""}
                        onChange={(e) => updateProject(selectedProjectIndex, { link: e.target.value })}
                        placeholder="https://exemplu.ro"
                        className="mt-1 h-9 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Text Afișat Link
                      </label>
                      <Input
                        value={selectedProject.linkText || ""}
                        onChange={(e) => updateProject(selectedProjectIndex, { linkText: e.target.value })}
                        placeholder="ex: Vezi pe platforma oficială"
                        className="mt-1 h-9 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="space-y-2 rounded-2xl border border-border bg-background/50 p-4">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Etichete (Tags)
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {(selectedProject.tags || []).map((t) => (
                        <Badge key={t} variant="secondary" className="rounded-full px-3 py-1 gap-1 text-xs">
                          {t}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(t)}
                            className="hover:text-red-500"
                          >
                            <X className="size-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={newTagInput}
                        onChange={(e) => setNewTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddTag();
                          }
                        }}
                        placeholder="Adaugă etichetă nouă..."
                        className="h-8 rounded-xl text-xs"
                      />
                      <Button size="sm" variant="secondary" onClick={handleAddTag} className="rounded-xl h-8 text-xs">
                        Adaugă
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: GALLERY MANAGER */}
              {activeTab === "gallery" && (
                <div className="space-y-6">
                  {/* Master Per-Project Gallery Toggle Card */}
                  <div className={`p-4 rounded-2xl border transition-colors ${
                    selectedProject.hasGallery
                      ? "border-emerald-500/40 bg-emerald-500/5 dark:bg-emerald-950/20"
                      : "border-border bg-muted/20"
                  }`}>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedProject.hasGallery)}
                        onChange={(e) => {
                          updateProject(selectedProjectIndex, {
                            hasGallery: e.target.checked,
                          });
                        }}
                        className="size-5 rounded border-border text-emerald-600 focus:ring-emerald-500 mt-0.5"
                      />
                      <div>
                        <span className="font-bold text-sm text-foreground">
                          Activează galeria foto pentru acest proiect
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          Când este activată, galeria de imagini va fi afișată pe pagina proiectului, permițând vizitatorilor să vizualizeze pozele în modul Lightbox. Dacă este dezactivată, secțiunea foto nu va fi vizibilă deloc.
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Add Images Controls */}
                  <div className="rounded-2xl border border-border bg-card p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Adăugare imagini în galerie
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowBulkInput(!showBulkInput)}
                        className="rounded-xl text-xs h-7 text-primary"
                      >
                        {showBulkInput ? "Ascunde adăugare multiplă" : "Adăugare multiplă (Bulk)"}
                      </Button>
                    </div>

                    {/* Single URL Input */}
                    <div className="flex gap-2">
                      <Input
                        value={singleImageUrl}
                        onChange={(e) => setSingleImageUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddSingleGalleryImage();
                          }
                        }}
                        placeholder="Lipește URL imagine (https://...)"
                        className="h-9 rounded-xl text-xs flex-1"
                      />
                      <Button
                        size="sm"
                        onClick={handleAddSingleGalleryImage}
                        disabled={!singleImageUrl.trim()}
                        className="rounded-xl h-9 text-xs"
                      >
                        Adaugă URL
                      </Button>
                    </div>

                    {/* File browse upload (Multiple) */}
                    <div className="flex flex-col gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-border bg-background/80 px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted/40 transition-colors shadow-xs">
                          <Upload className="size-4 text-primary" />
                          {isUploadingGallery ? (uploadProgress || "Se încarcă fișierele...") : "Încarcă imagini din PC (selectare multiplă)"}
                          <input
                            type="file"
                            multiple
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="hidden"
                            disabled={isUploadingGallery}
                            onChange={handleUploadGalleryFiles}
                          />
                        </label>
                        {isUploadingGallery && (
                          <span className="text-xs text-primary font-medium animate-pulse">
                            {uploadProgress}
                          </span>
                        )}
                      </div>
                      {uploadError && <p className="text-xs text-red-500 font-medium">{uploadError}</p>}
                    </div>

                    {/* Bulk URLs Textarea */}
                    {showBulkInput && (
                      <div className="space-y-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3.5">
                        <p className="text-xs font-semibold text-foreground">
                          Lipește mai multe URL-uri de imagini (câte unul pe rând sau separate prin virgulă):
                        </p>
                        <textarea
                          value={bulkUrlsText}
                          onChange={(e) => setBulkUrlsText(e.target.value)}
                          rows={4}
                          className="w-full rounded-xl border border-border bg-background p-2.5 text-xs font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          placeholder="https://site.ro/imagine1.jpg&#10;https://site.ro/imagine2.jpg"
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            onClick={handleBulkAddGalleryImages}
                            className="rounded-xl h-8 text-xs font-semibold"
                          >
                            Importă toate linkurile
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* GALLERY IMAGES LIST / GRID */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                          <Images className="size-4 text-primary" />
                          Imagini în galerie ({selectedProject.gallery?.length || 0})
                        </h4>
                        {selectedProject.gallery && selectedProject.gallery.length > 1 && (
                          <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                            <GripVertical className="size-3 text-primary" />
                            Trageți oricare imagine (Drag &amp; Drop) pentru a-i schimba ordinea.
                          </p>
                        )}
                      </div>
                      {selectedProject.gallery && selectedProject.gallery.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (window.confirm("Sigur doriți să goliți toate imaginile din această galerie?")) {
                              updateProject(selectedProjectIndex, { gallery: [] });
                            }
                          }}
                          className="text-xs text-red-500 hover:text-red-700 h-7"
                        >
                          Golește galeria
                        </Button>
                      )}
                    </div>

                    {(!selectedProject.gallery || selectedProject.gallery.length === 0) ? (
                      <div className="rounded-2xl border border-dashed border-border p-8 text-center bg-muted/10">
                        <Images className="size-8 mx-auto text-muted-foreground/50 mb-2" />
                        <p className="text-sm text-muted-foreground">Galeria nu conține nicio imagine încă.</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">
                          Adăugați URL-uri sau încărcați fișiere folosind opțiunile de mai sus.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[520px] overflow-y-auto pr-1">
                        {selectedProject.gallery.map((imgUrl, imgIdx) => {
                          const isFirst = imgIdx === 0;
                          const isLast = imgIdx === selectedProject.gallery!.length - 1;

                          return (
                            <div
                              key={`${imgUrl}-${imgIdx}`}
                              draggable
                              onDragStart={(e) => handleGalleryDragStart(e, imgIdx)}
                              onDragOver={(e) => handleGalleryDragOver(e, imgIdx)}
                              onDrop={(e) => handleGalleryDrop(e, imgIdx)}
                              onDragEnd={handleGalleryDragEnd}
                              className={`group relative aspect-[4/3] rounded-xl overflow-hidden border bg-card shadow-xs transition-all duration-150 select-none cursor-grab active:cursor-grabbing ${
                                draggedGalleryIdx === imgIdx
                                  ? "opacity-30 scale-95 border-dashed border-primary ring-2 ring-primary/40"
                                  : dragOverGalleryIdx === imgIdx
                                  ? "ring-2 ring-primary border-primary scale-[1.03] shadow-lg z-10"
                                  : "border-border hover:border-primary/50"
                              }`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={resolveRuntimeAssetPath(imgUrl)}
                                alt={`Foto ${imgIdx + 1}`}
                                className="size-full object-cover pointer-events-none"
                                onError={(e) => {
                                  e.currentTarget.src = "/images/transparent.svg";
                                }}
                              />

                              {/* Index badge with Grip */}
                              <span className="absolute top-1.5 left-1.5 z-10 flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs pointer-events-none">
                                <GripVertical className="size-3 text-white/70" />
                                #{imgIdx + 1}
                              </span>

                              {/* Action controls on hover */}
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2 pointer-events-auto">
                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRemoveGalleryImage(imgIdx);
                                    }}
                                    className="rounded-full bg-red-600/80 p-1.5 text-white hover:bg-red-600 transition-colors"
                                    title="Șterge imagine"
                                  >
                                    <Trash2 className="size-3" />
                                  </button>
                                </div>

                                <div className="flex justify-between items-center">
                                  <span className="text-[10px] text-white/80 font-medium">Trage pt. reordonare</span>
                                  <div className="flex gap-1">
                                    {!isFirst && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleMoveGalleryImage(imgIdx, "up");
                                        }}
                                        className="rounded-md bg-white/20 p-1 text-white hover:bg-white/40"
                                        title="Mută mai sus"
                                      >
                                        <ArrowUp className="size-3" />
                                      </button>
                                    )}
                                    {!isLast && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleMoveGalleryImage(imgIdx, "down");
                                        }}
                                        className="rounded-md bg-white/20 p-1 text-white hover:bg-white/40"
                                        title="Mută mai jos"
                                      >
                                        <ArrowDown className="size-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: DESCRIPTION PARAGRAPHS */}
              {activeTab === "description" && (
                <div className="space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Fiecare paragraf este afișat distinct în conținutul proiectului. Puteți edita, reordona sau adăuga paragrafe noi.
                  </p>

                  <div className="space-y-3">
                    {(selectedProject.description || []).map((para, pIdx) => (
                      <div
                        key={pIdx}
                        className="rounded-2xl border border-border bg-background/60 p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span className="font-bold">Paragraf #{pIdx + 1}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveParagraph(pIdx)}
                            className="h-6 text-xs text-red-500 hover:text-red-700"
                          >
                            Șterge
                          </Button>
                        </div>
                        <textarea
                          value={para}
                          onChange={(e) => handleUpdateParagraph(pIdx, e.target.value)}
                          rows={3}
                          className="w-full rounded-xl border border-border bg-background p-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Add Paragraph */}
                  <div className="rounded-2xl border border-dashed border-border p-4 space-y-3">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Adaugă Paragraf Nou
                    </label>
                    <textarea
                      value={newParagraphInput}
                      onChange={(e) => setNewParagraphInput(e.target.value)}
                      rows={3}
                      placeholder="Scrieți textul noului paragraf..."
                      className="w-full rounded-xl border border-border bg-background p-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={handleAddParagraph}
                        disabled={!newParagraphInput.trim()}
                        className="rounded-xl text-xs font-semibold gap-1.5"
                      >
                        <Plus className="size-3.5" /> Adaugă Paragraf
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
