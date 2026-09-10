"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Plus,
  Trash2,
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

interface NavLinkItem {
  title: string;
  href: string;
}

interface NavbarLinksEditorProps {
  navbarData: JsonValue | undefined;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onFileBrowseUpload: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading: (path: PathSegment[]) => boolean;
}

const DEFAULT_MAIN_LINKS: NavLinkItem[] = [
  { title: "Acasă", href: "/" },
  { title: "Istoric", href: "/istoric-liceu" },
  { title: "Ofertă educațională", href: "/oferta-educationala" },
  { title: "Noutăți", href: "/noutati" },
  { title: "Proiecte", href: "/proiecte" },
  { title: "Profesori", href: "/profesori" },
  { title: "Contact", href: "/contact" },
];

const DEFAULT_TOPBAR_LINKS: NavLinkItem[] = [
  { title: "Admitere", href: "/oferta-educationala" },
  { title: "Orar", href: "/orar" },
  { title: "Clase", href: "/clase" },
  { title: "Rezultate", href: "/rezultate" },
  { title: "Documente", href: "/documente" },
  { title: "E-learning", href: "/elearning" },
  { title: "Orientare", href: "/orientare" },
];

export function NavbarLinksEditor({
  navbarData,
  onValueChange,
  onFileBrowseUpload,
  isPathUploading,
}: NavbarLinksEditorProps) {
  const [selectedSubTab, setSelectedSubTab] = useState<"main" | "topbar">("main");

  const navbarObj = useMemo(() => {
    return isJsonObject(navbarData) ? navbarData : {};
  }, [navbarData]);

  // Main navigation links
  const mainLinks = useMemo(() => {
    if (Array.isArray(navbarObj.links)) {
      return navbarObj.links as unknown as NavLinkItem[];
    }
    return DEFAULT_MAIN_LINKS;
  }, [navbarObj]);

  // Top utility bar links
  const topBarLinks = useMemo(() => {
    if (Array.isArray(navbarObj.topBarLinks) && navbarObj.topBarLinks.length > 0) {
      return navbarObj.topBarLinks as unknown as NavLinkItem[];
    }
    return DEFAULT_TOPBAR_LINKS;
  }, [navbarObj]);

  const activeLinks = selectedSubTab === "main" ? mainLinks : topBarLinks;
  const activeField = selectedSubTab === "main" ? "links" : "topBarLinks";

  // Reorder links (Move Up)
  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    const next = [...activeLinks];
    const temp = next[index - 1];
    next[index - 1] = next[index];
    next[index] = temp;
    onValueChange(["navbar", activeField], next as unknown as JsonValue);
  };

  // Reorder links (Move Down)
  const handleMoveDown = (index: number) => {
    if (index >= activeLinks.length - 1) return;
    const next = [...activeLinks];
    const temp = next[index + 1];
    next[index + 1] = next[index];
    next[index] = temp;
    onValueChange(["navbar", activeField], next as unknown as JsonValue);
  };

  // Update link property
  const handleUpdateLink = (index: number, key: keyof NavLinkItem, value: string) => {
    const next = activeLinks.map((item, idx) =>
      idx === index ? { ...item, [key]: value } : item
    );
    onValueChange(["navbar", activeField], next as unknown as JsonValue);
  };

  // Delete link
  const handleDeleteLink = (index: number) => {
    const item = activeLinks[index];
    if (confirm(`Sigur doriți să ștergeți link-ul „${item.title}”?`)) {
      const next = activeLinks.filter((_, idx) => idx !== index);
      onValueChange(["navbar", activeField], next as unknown as JsonValue);
    }
  };

  // Add new link
  const handleAddLink = () => {
    const newItem: NavLinkItem = {
      title: selectedSubTab === "main" ? "Pagină nouă" : "Link rapid",
      href: "/pagina-noua",
    };
    const next = [...activeLinks, newItem];
    onValueChange(["navbar", activeField], next as unknown as JsonValue);
  };

  return (
    <div className="space-y-6">
      {/* Sub-tabs Selector for both navbars */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div>
          <h3 className="text-base font-bold text-foreground">
            Administrare Bare de Navigație
          </h3>
          <p className="text-xs text-muted-foreground">
            Modificați poziția, denumirea și destinația link-urilor din ambele bare de meniu.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border bg-background p-1">
          <Button
            type="button"
            size="sm"
            variant={selectedSubTab === "main" ? "default" : "ghost"}
            onClick={() => setSelectedSubTab("main")}
            className="rounded-lg text-xs"
          >
            Bara Principală ({mainLinks.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={selectedSubTab === "topbar" ? "default" : "ghost"}
            onClick={() => setSelectedSubTab("topbar")}
            className="rounded-lg text-xs"
          >
            Bara Superioară / Quick Links ({topBarLinks.length})
          </Button>
        </div>
      </div>

      {/* Description & Add Button for the selected navbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/20 p-4">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {selectedSubTab === "main"
              ? "Link-uri Bara Principală (Meniu Desktop & Mobil)"
              : "Link-uri Bara Superioară (Bandă Verde / Link-uri Rapide de Sus)"}
          </p>
          <p className="text-xs text-muted-foreground">
            Folosiți săgețile Sus/Jos pentru a reordona poziția link-urilor în meniu.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={handleAddLink}
          className="rounded-xl shadow-sm"
        >
          <Plus className="mr-1.5 size-4" />
          Adaugă link
        </Button>
      </div>

      {/* Links List with Reorder Controls */}
      <div className="space-y-3">
        {activeLinks.map((item, index) => {
          const isFirst = index === 0;
          const isLast = index === activeLinks.length - 1;

          return (
            <Card
              key={`${activeField}-${index}`}
              className="flex flex-col gap-3 rounded-xl border-border/80 bg-card p-3 shadow-sm transition-all sm:flex-row sm:items-center sm:gap-4"
            >
              {/* Position Badge & Order Controls */}
              <div className="flex items-center gap-1.5">
                <Badge
                  variant="outline"
                  className="size-7 justify-center rounded-lg p-0 font-mono text-xs font-bold text-muted-foreground"
                >
                  {index + 1}
                </Badge>

                <div className="flex flex-row sm:flex-col gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={isFirst}
                    onClick={() => handleMoveUp(index)}
                    title="Mută mai sus"
                    className="size-6 rounded-md p-0 disabled:opacity-30"
                  >
                    <ArrowUp className="size-3" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={isLast}
                    onClick={() => handleMoveDown(index)}
                    title="Mută mai jos"
                    className="size-6 rounded-md p-0 disabled:opacity-30"
                  >
                    <ArrowDown className="size-3" />
                  </Button>
                </div>
              </div>

              {/* Title & URL Inputs */}
              <div className="grid flex-1 gap-2 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Text afișat în meniu
                  </span>
                  <Input
                    value={item.title}
                    onChange={(e) => handleUpdateLink(index, "title", e.target.value)}
                    placeholder="Denumire link..."
                    className="h-9 rounded-lg text-sm font-medium"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    URL / Destinație
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={item.href}
                      onChange={(e) => handleUpdateLink(index, "href", e.target.value)}
                      placeholder="/cale sau https://..."
                      className="h-9 rounded-lg font-mono text-xs"
                    />
                    {item.href && item.href !== "#" ? (
                      <Link
                        href={item.href}
                        target={item.href.startsWith("http") ? "_blank" : undefined}
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Verifică linkul"
                      >
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    ) : null}
                  </div>
                </label>
              </div>

              {/* Delete Button */}
              <div className="flex justify-end sm:self-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteLink(index)}
                  title="Șterge acest link"
                  className="size-8 rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </Card>
          );
        })}

        {activeLinks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Nu există link-uri definite în acest meniu.
            <div className="mt-3">
              <Button size="sm" variant="outline" onClick={handleAddLink}>
                <Plus className="mr-1.5 size-4" />
                Adaugă primul link
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
