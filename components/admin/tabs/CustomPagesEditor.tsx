/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, type ChangeEvent } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Layers,
  FileText,
  AlertCircle,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Megaphone,
  ArrowLeft,
  Upload,
  Sparkles,
  CheckCircle,
  Eye,
  Copy,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";
import type {
  CustomPageItem,
  HeroType,
  PageBlock,
  BlockType,
} from "@/lib/types";

interface CustomPagesEditorProps {
  customPages: CustomPageItem[];
  onChange: (pages: CustomPageItem[]) => void;
  onFileBrowseUpload?: (path: (string | number)[], file: File) => Promise<void>;
  isPathUploading?: (path: (string | number)[]) => boolean;
}

const HERO_TYPES: { id: HeroType; label: string; desc: string }[] = [
  { id: "standard", label: "Standard", desc: "Gradient subtil, titlu, descriere și imagine în dreapta" },
  { id: "banner", label: "Banner Întins", desc: "Fundal închis, efect cinematic și text de mare impact" },
  { id: "split", label: "Split (2 Coloane)", desc: "Text detaliat pe stânga și card imagine proeminent pe dreapta" },
  { id: "minimal", label: "Minimalist", desc: "Antet compact cu bară de accent, optim pentru documente" },
];

const BLOCK_DEFINITIONS: {
  type: BlockType;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultData: unknown;
}[] = [
  {
    type: "text",
    label: "Text & Paragrafe",
    desc: "Titlu, subtitlu și conținut formatat în paragrafe",
    icon: FileText,
    defaultData: {
      title: "Titlu secțiune",
      subtitle: "",
      content: "Scrieți aici conținutul detaliat al acestei secțiuni...",
      align: "left",
    },
  },
  {
    type: "callout",
    label: "Alertă / Notă (Callout)",
    desc: "Casete evidențiate: informare, avertisment, succes sau sfat util",
    icon: AlertCircle,
    defaultData: {
      variant: "info",
      title: "Notă informativă",
      message: "Introduceți aici mesajul sau atenționarea importantă.",
    },
  },
  {
    type: "cards_grid",
    label: "Grilă Carduri Interactive",
    desc: "2, 3 sau 4 coloane cu pictograme, tag-uri și link-uri",
    icon: LayoutGrid,
    defaultData: {
      title: "Oportunități și Resurse",
      subtitle: "Descoperă direcțiile principale",
      columns: 3,
      cards: [
        {
          id: "card-1",
          title: "Direcția 1",
          description: "Scurtă descriere a acestui obiectiv sau serviciu.",
          icon: "book",
          tag: "Activ",
        },
        {
          id: "card-2",
          title: "Direcția 2",
          description: "Scurtă descriere a celei de-a doua inițiative.",
          icon: "award",
          tag: "Nou",
        },
        {
          id: "card-3",
          title: "Direcția 3",
          description: "Scurtă descriere a resursei oferite.",
          icon: "sparkles",
        },
      ],
    },
  },
  {
    type: "accordion",
    label: "Acordeon (Întrebări / FAQ)",
    desc: "Secțiuni pliabile perfecte pentru întrebări și răspunsuri",
    icon: ChevronDown,
    defaultData: {
      title: "Întrebări Frecvente",
      subtitle: "Răspunsuri la cele mai comune nelămuriri",
      items: [
        {
          id: "acc-1",
          question: "Cum pot beneficia de acest program?",
          answer: "Detalii pas cu pas despre procedura de înscriere și documentele necesare.",
        },
        {
          id: "acc-2",
          question: "Cine are acces la aceste facilități?",
          answer: "Toți elevii și cadrele didactice ale liceului conform regulamentului intern.",
        },
      ],
    },
  },
  {
    type: "split_media",
    label: "Media & Text (Split)",
    desc: "Secțiune combinată: text, listă cu bife și fotografie mare",
    icon: ImageIcon,
    defaultData: {
      mediaPosition: "right",
      imageUrl: "/images/liceu1_1.jpg",
      badge: "Prezentare",
      title: "Dotări și Oportunități Practice",
      description: "Oferim elevilor acces la laboratoare moderne și parteneriate strategice.",
      bullets: ["Echipamente de ultimă generație", "Stagii practice garantate", "Mentorat de specialitate"],
      linkText: "Află mai multe",
      linkUrl: "#",
    },
  },
  {
    type: "documents",
    label: "Descărcare Documente",
    desc: "Carduri dedicate pentru regulamente, șabloane și acte oficiale",
    icon: FileText,
    defaultData: {
      title: "Documente Oficiale",
      subtitle: "Descarcă fișierele și anexele necesare",
      documents: [
        {
          id: "doc-1",
          title: "Regulamentul de Organizare",
          fileUrl: "/documents/regulament.pdf",
          fileType: "PDF",
          fileSize: "1.4 MB",
          date: "2024-2025",
        },
      ],
    },
  },
  {
    type: "cta",
    label: "Apel la Acțiune (CTA)",
    desc: "Banner de conversie cu titlu vizibil și butoane de acțiune",
    icon: Megaphone,
    defaultData: {
      title: "Ești gata să faci pasul următor?",
      description: "Descoperă oferta educațională a liceului sau contactează secretariatul.",
      primaryButtonText: "Vezi Oferta Educațională",
      primaryButtonUrl: "/oferta-educationala",
      secondaryButtonText: "Contactează-ne",
      secondaryButtonUrl: "/contact",
    },
  },
];

export function CustomPagesEditor({
  customPages = [],
  onChange,
  onFileBrowseUpload,
  isPathUploading,
}: CustomPagesEditorProps) {
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

  const selectedPage = customPages.find((p) => p.id === selectedPageId);

  const handleUpdatePage = (updated: CustomPageItem) => {
    const next = customPages.map((p) => (p.id === updated.id ? updated : p));
    onChange(next);
  };

  const handleCreatePage = () => {
    const id = `page-${Date.now()}`;
    const newPage: CustomPageItem = {
      id,
      slug: `pagina-noua-${customPages.length + 1}`,
      title: `Pagină nouă ${customPages.length + 1}`,
      description: "Descrierea noii pagini create.",
      heroType: "standard",
      badge: "Informații",
      blocks: [
        {
          id: `block-${Date.now()}`,
          type: "text",
          data: {
            title: "Despre această secțiune",
            subtitle: "Introducere",
            content: "Editează acest text pentru a-ți personaliza pagina cu informațiile dorite.",
            align: "left",
          },
        },
      ],
      isPublished: true,
      sortOrder: customPages.length,
    };
    onChange([...customPages, newPage]);
    setSelectedPageId(id);
  };

  const handleDeletePage = (id: string) => {
    if (confirm("Sigur doriți să ștergeți această pagină?")) {
      const next = customPages.filter((p) => p.id !== id);
      onChange(next);
      if (selectedPageId === id) {
        setSelectedPageId(null);
      }
    }
  };

  const handleMovePage = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= customPages.length) return;
    const next = [...customPages];
    const temp = next[index];
    next[index] = next[newIndex];
    next[newIndex] = temp;
    next.forEach((p, idx) => {
      p.sortOrder = idx;
    });
    onChange(next);
  };

  // 1. PAGE LIST VIEW
  if (!selectedPage) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/30 p-5 rounded-2xl border border-border">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Layers className="size-5 text-primary" />
              Pagini Personalizate Modulare ({customPages.length})
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Creați și administrați pagini customizabile cu șabloane hero și blocuri modulare flexibile.
            </p>
          </div>
          <Button
            type="button"
            onClick={handleCreatePage}
            className="rounded-xl font-semibold shadow-sm"
          >
            <Plus className="size-4 mr-2" />
            Creează pagină nouă
          </Button>
        </div>

        {customPages.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-border rounded-2xl p-8">
            <Layers className="size-12 mx-auto text-muted-foreground/50 mb-3" />
            <h4 className="text-lg font-semibold text-foreground">Nu există pagini personalizate</h4>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-6">
              Începeți prin a crea un șablon de pagină pentru parteneriate, regulamente sau proiecte speciale.
            </p>
            <Button type="button" onClick={handleCreatePage}>
              <Plus className="size-4 mr-2" />
              Adaugă prima pagină
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {customPages.map((page, index) => (
              <Card
                key={page.id}
                className="flex flex-col justify-between p-5 rounded-2xl border border-border shadow-xs hover:border-primary/40 hover:shadow-sm transition-all duration-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        page.isPublished
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {page.isPublished ? "● Publicat" : "○ Ciornă"}
                    </span>
                    <span className="text-xs uppercase font-medium text-muted-foreground border border-border rounded-md px-2 py-0.5">
                      {page.heroType || "standard"}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-foreground line-clamp-1">{page.title}</h4>
                  <p className="text-xs font-mono text-muted-foreground mt-1">/pagini/{page.slug}</p>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{page.description}</p>

                  <div className="mt-3 flex items-center gap-2 text-xs text-primary font-medium">
                    <Sparkles className="size-3.5" />
                    <span>{page.blocks?.length || 0} blocuri de conținut</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={index === 0}
                      onClick={() => handleMovePage(index, "up")}
                      title="Mută mai sus"
                    >
                      <ArrowUp className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={index === customPages.length - 1}
                      onClick={() => handleMovePage(index, "down")}
                      title="Mută mai jos"
                    >
                      <ArrowDown className="size-3.5" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={`/pagini/${page.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted"
                      title="Previzualizează live"
                    >
                      <Eye className="size-4" />
                    </a>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setSelectedPageId(page.id)}
                      className="h-8 rounded-lg text-xs font-semibold"
                    >
                      Editează
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:bg-destructive/10"
                      onClick={() => handleDeletePage(page.id)}
                      title="Șterge pagina"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 2. PAGE DETAILED EDITOR VIEW
  return (
    <PageDetailEditor
      page={selectedPage}
      onBack={() => setSelectedPageId(null)}
      onSave={handleUpdatePage}
      onFileBrowseUpload={onFileBrowseUpload}
      isPathUploading={isPathUploading}
    />
  );
}

/* =========================================================================
   PAGE DETAIL & MODULAR BLOCK BUILDER
   ========================================================================= */
function PageDetailEditor({
  page,
  onBack,
  onSave,
  onFileBrowseUpload,
  isPathUploading,
}: {
  page: CustomPageItem;
  onBack: () => void;
  onSave: (page: CustomPageItem) => void;
  onFileBrowseUpload?: (path: (string | number)[], file: File) => Promise<void>;
  isPathUploading?: (path: (string | number)[]) => boolean;
}) {
  const [currentPage, setCurrentPage] = useState<CustomPageItem>(page);

  const update = (patch: Partial<CustomPageItem>) => {
    const updated = { ...currentPage, ...patch };
    setCurrentPage(updated);
    onSave(updated);
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onFileBrowseUpload) return;
    const path = ["customPages", currentPage.id, "heroImage"];
    await onFileBrowseUpload(path, file);
    e.target.value = "";
  };

  // Block management
  const addBlock = (type: BlockType) => {
    const def = BLOCK_DEFINITIONS.find((d) => d.type === type);
    const newBlock: PageBlock = {
      id: `block-${Date.now()}`,
      type,
      data: JSON.parse(JSON.stringify(def?.defaultData || {})),
    } as PageBlock;

    const nextBlocks = [...(currentPage.blocks || []), newBlock];
    update({ blocks: nextBlocks });
  };

  const updateBlock = (blockId: string, data: unknown) => {
    const nextBlocks = (currentPage.blocks || []).map((b) =>
      b.id === blockId ? { ...b, data } : b
    );
    update({ blocks: nextBlocks as PageBlock[] });
  };

  const deleteBlock = (blockId: string) => {
    const nextBlocks = (currentPage.blocks || []).filter((b) => b.id !== blockId);
    update({ blocks: nextBlocks });
  };

  const moveBlock = (index: number, direction: "up" | "down") => {
    const nextBlocks = [...(currentPage.blocks || [])];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= nextBlocks.length) return;
    const temp = nextBlocks[index];
    nextBlocks[index] = nextBlocks[targetIdx];
    nextBlocks[targetIdx] = temp;
    update({ blocks: nextBlocks });
  };

  return (
    <div className="space-y-8">
      {/* Top Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            className="rounded-xl font-semibold"
          >
            <ArrowLeft className="size-4 mr-2" />
            Înapoi la listă
          </Button>
          <div>
            <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
              Editează: {currentPage.title}
            </h3>
            <p className="text-xs font-mono text-muted-foreground">/pagini/{currentPage.slug}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`/pagini/${currentPage.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <ExternalLink className="size-3.5" />
            Vezi în site
          </a>

          <label className="flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-semibold cursor-pointer bg-card hover:bg-muted">
            <input
              type="checkbox"
              checked={currentPage.isPublished}
              onChange={(e) => update({ isPublished: e.target.checked })}
              className="rounded"
            />
            <span>{currentPage.isPublished ? "Publicat" : "Ciornă"}</span>
          </label>
        </div>
      </div>

      {/* SECTION 1: Page Configuration & Hero Settings */}
      <Card className="p-6 rounded-2xl border border-border space-y-6">
        <div className="border-b border-border pb-3">
          <h4 className="text-base font-bold text-foreground">1. Configurare Pagină & Șablon Antet (Hero)</h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Personalizează titlul, adresa URL și stilul vizual al primului ecran.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">Titlu pagină</span>
            <Input
              value={currentPage.title}
              onChange={(e) => update({ title: e.target.value })}
              className="rounded-xl font-medium"
              placeholder="ex: Regulamente & Ghiduri"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">Slug URL (cale adresă)</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground">/pagini/</span>
              <Input
                value={currentPage.slug}
                onChange={(e) =>
                  update({
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-_]/g, "-")
                      .replace(/-+/g, "-"),
                  })
                }
                className="rounded-xl font-mono text-sm"
                placeholder="ex: regulamente"
              />
            </div>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">Badge / Etichetă antet</span>
            <Input
              value={currentPage.badge || ""}
              onChange={(e) => update({ badge: e.target.value })}
              className="rounded-xl"
              placeholder="ex: Documente oficiale, Noutăți, Ghid"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">Descriere scurtă (Subtitlu & SEO)</span>
            <Input
              value={currentPage.description}
              onChange={(e) => update({ description: e.target.value })}
              className="rounded-xl"
              placeholder="Descrierea afișată în hero și în căutări"
            />
          </label>
        </div>

        {/* Hero Style Picker */}
        <div>
          <span className="text-xs font-semibold text-foreground/80 mb-2 block">
            Stil Șablon Hero (Header)
          </span>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {HERO_TYPES.map((ht) => (
              <button
                key={ht.id}
                type="button"
                onClick={() => update({ heroType: ht.id })}
                className={`flex flex-col text-left p-3.5 rounded-xl border transition-all ${
                  currentPage.heroType === ht.id
                    ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/30"
                    : "border-border bg-card hover:border-border/80 hover:bg-muted/40"
                }`}
              >
                <span className="text-sm font-bold text-foreground">{ht.label}</span>
                <span className="text-xs text-muted-foreground mt-1">{ht.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Hero Image */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-foreground/80">Imagine Hero (opțional)</span>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              value={currentPage.heroImage || ""}
              onChange={(e) => update({ heroImage: e.target.value })}
              className="rounded-xl flex-1 min-w-[240px]"
              placeholder="/images/liceu1_1.jpg sau https://..."
            />
            {onFileBrowseUpload && (
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <Button type="button" variant="outline" size="sm" className="rounded-xl pointer-events-none">
                  <Upload className="size-4 mr-2" />
                  Încarcă
                </Button>
              </label>
            )}
            {currentPage.heroImage && (
              <div className="size-10 rounded-lg overflow-hidden border border-border">
                <img
                  src={resolveRuntimeAssetPath(currentPage.heroImage)}
                  alt="Hero Preview"
                  className="size-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* SECTION 2: Modular Blocks Builder */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Layers className="size-5 text-primary" />
              2. Blocuri de Conținut Modulare ({currentPage.blocks?.length || 0})
            </h4>
            <p className="text-xs text-muted-foreground mt-0.5">
              Reordonează, configurează sau adaugă blocuri pentru a construi structura paginii.
            </p>
          </div>
        </div>

        {/* Existing Blocks List */}
        <div className="space-y-4">
          {(currentPage.blocks || []).map((block, index) => {
            const def = BLOCK_DEFINITIONS.find((d) => d.type === block.type);
            const Icon = def?.icon || Layers;

            return (
              <Card
                key={block.id}
                className="p-5 rounded-2xl border border-border shadow-xs space-y-4 bg-card"
              >
                {/* Block Header */}
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-bold">
                      {index + 1}
                    </span>
                    <Icon className="size-4 text-primary" />
                    <span className="text-sm font-bold text-foreground">
                      {def?.label || block.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      disabled={index === 0}
                      onClick={() => moveBlock(index, "up")}
                      title="Mută mai sus"
                    >
                      <ArrowUp className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      disabled={index === (currentPage.blocks?.length || 1) - 1}
                      onClick={() => moveBlock(index, "down")}
                      title="Mută mai jos"
                    >
                      <ArrowDown className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 text-destructive hover:bg-destructive/10"
                      onClick={() => deleteBlock(block.id)}
                      title="Șterge bloc"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Block Form Details */}
                <BlockForm
                  block={block}
                  onChange={(newData) => updateBlock(block.id, newData)}
                />
              </Card>
            );
          })}
        </div>

        {/* Add Block Selector */}
        <div className="bg-muted/20 border border-dashed border-border rounded-2xl p-6">
          <h5 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
            <Plus className="size-4 text-primary" />
            Adaugă un nou bloc în pagină
          </h5>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {BLOCK_DEFINITIONS.map((bDef) => {
              const Icon = bDef.icon;
              return (
                <button
                  key={bDef.type}
                  type="button"
                  onClick={() => addBlock(bDef.type)}
                  className="flex items-start gap-3 p-3.5 text-left rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-xs transition-all duration-150 group"
                >
                  <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-foreground block">{bDef.label}</span>
                    <span className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">
                      {bDef.desc}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   INDIVIDUAL BLOCK FORM EDITORS
   ========================================================================= */
function BlockForm({
  block,
  onChange,
}: {
  block: PageBlock;
  onChange: (newData: unknown) => void;
}) {
  const data = block.data as Record<string, any>;

  const update = (patch: Record<string, any>) => {
    onChange({ ...data, ...patch });
  };

  if (block.type === "text") {
    return (
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Titlu secțiune (opțional)</span>
            <Input
              value={data.title || ""}
              onChange={(e) => update({ title: e.target.value })}
              className="rounded-xl text-sm"
              placeholder="ex: Structura Curriculară"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Subtitlu (opțional)</span>
            <Input
              value={data.subtitle || ""}
              onChange={(e) => update({ subtitle: e.target.value })}
              className="rounded-xl text-sm"
              placeholder="ex: Obiective generale"
            />
          </label>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-foreground/80">Aliniere text:</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => update({ align: "left" })}
              className={`px-2.5 py-1 text-xs rounded-lg border font-medium ${
                data.align !== "center"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border text-muted-foreground"
              }`}
            >
              Stânga
            </button>
            <button
              type="button"
              onClick={() => update({ align: "center" })}
              className={`px-2.5 py-1 text-xs rounded-lg border font-medium ${
                data.align === "center"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border text-muted-foreground"
              }`}
            >
              Centrat
            </button>
          </div>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-foreground/80">Conținut text</span>
          <Textarea
            value={data.content || ""}
            onChange={(e) => update({ content: e.target.value })}
            rows={5}
            className="rounded-xl text-sm font-sans"
            placeholder="Scrieți paragrafele aici. Se pot lăsa rânduri goale pentru a separa ideile."
          />
        </label>
      </div>
    );
  }

  if (block.type === "callout") {
    return (
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Tip alertă</span>
            <select
              value={data.variant || "info"}
              onChange={(e) => update({ variant: e.target.value })}
              className="h-9 rounded-xl border border-input bg-card px-3 text-sm font-medium"
            >
              <option value="info">Informativ (Albastru)</option>
              <option value="warning">Avertisment (Chihlimbar)</option>
              <option value="success">Succes / Important (Verde)</option>
              <option value="tip">Sfat util (Indigo)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Titlu alertă (opțional)</span>
            <Input
              value={data.title || ""}
              onChange={(e) => update({ title: e.target.value })}
              className="rounded-xl text-sm"
              placeholder="ex: Termen limită depunere dosar"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-foreground/80">Mesaj</span>
          <Textarea
            value={data.message || ""}
            onChange={(e) => update({ message: e.target.value })}
            rows={3}
            className="rounded-xl text-sm"
            placeholder="Mesajul alertei..."
          />
        </label>
      </div>
    );
  }

  if (block.type === "cards_grid") {
    const cards = Array.isArray(data.cards) ? data.cards : [];

    const addCard = () => {
      const newCards = [
        ...cards,
        {
          id: `card-${Date.now()}`,
          title: "Titlu Card",
          description: "Descriere succintă.",
          icon: "sparkles",
        },
      ];
      update({ cards: newCards });
    };

    const updateCard = (cIdx: number, patch: Record<string, any>) => {
      const next = [...cards];
      next[cIdx] = { ...next[cIdx], ...patch };
      update({ cards: next });
    };

    const deleteCard = (cIdx: number) => {
      const next = cards.filter((_: any, i: number) => i !== cIdx);
      update({ cards: next });
    };

    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Titlu secțiune carduri</span>
            <Input
              value={data.title || ""}
              onChange={(e) => update({ title: e.target.value })}
              className="rounded-xl text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Subtitlu</span>
            <Input
              value={data.subtitle || ""}
              onChange={(e) => update({ subtitle: e.target.value })}
              className="rounded-xl text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Număr coloane</span>
            <select
              value={data.columns || 3}
              onChange={(e) => update({ columns: Number(e.target.value) })}
              className="h-9 rounded-xl border border-input bg-card px-3 text-sm font-medium"
            >
              <option value={2}>2 Coloane</option>
              <option value={3}>3 Coloane</option>
              <option value={4}>4 Coloane</option>
            </select>
          </label>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground">Carduri ({cards.length})</span>
            <Button type="button" variant="outline" size="sm" onClick={addCard} className="h-7 text-xs rounded-lg">
              <Plus className="size-3.5 mr-1" />
              Adaugă card
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {cards.map((c: any, cIdx: number) => (
              <div key={c.id || cIdx} className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Card #{cIdx + 1}</span>
                  <button
                    type="button"
                    onClick={() => deleteCard(cIdx)}
                    className="text-destructive hover:opacity-80 p-1"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <Input
                  value={c.title || ""}
                  onChange={(e) => updateCard(cIdx, { title: e.target.value })}
                  placeholder="Titlu card"
                  className="rounded-lg h-8 text-xs font-semibold"
                />
                <Textarea
                  value={c.description || ""}
                  onChange={(e) => updateCard(cIdx, { description: e.target.value })}
                  placeholder="Descriere card"
                  rows={2}
                  className="rounded-lg text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={c.icon || ""}
                    onChange={(e) => updateCard(cIdx, { icon: e.target.value })}
                    placeholder="Icon (ex: book, award, users)"
                    className="rounded-lg h-8 text-xs"
                  />
                  <Input
                    value={c.tag || ""}
                    onChange={(e) => updateCard(cIdx, { tag: e.target.value })}
                    placeholder="Tag (ex: Nou)"
                    className="rounded-lg h-8 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={c.linkUrl || ""}
                    onChange={(e) => updateCard(cIdx, { linkUrl: e.target.value })}
                    placeholder="URL Link (opțional)"
                    className="rounded-lg h-8 text-xs font-mono"
                  />
                  <Input
                    value={c.linkText || ""}
                    onChange={(e) => updateCard(cIdx, { linkText: e.target.value })}
                    placeholder="Text link"
                    className="rounded-lg h-8 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (block.type === "accordion") {
    const items = Array.isArray(data.items) ? data.items : [];

    const addItem = () => {
      const next = [
        ...items,
        {
          id: `acc-${Date.now()}`,
          question: "Întrebare nouă?",
          answer: "Răspunsul detaliat...",
        },
      ];
      update({ items: next });
    };

    const updateItem = (idx: number, patch: Record<string, any>) => {
      const next = [...items];
      next[idx] = { ...next[idx], ...patch };
      update({ items: next });
    };

    const deleteItem = (idx: number) => {
      const next = items.filter((_: any, i: number) => i !== idx);
      update({ items: next });
    };

    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Titlu secțiune acordeon</span>
            <Input
              value={data.title || ""}
              onChange={(e) => update({ title: e.target.value })}
              className="rounded-xl text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Subtitlu</span>
            <Input
              value={data.subtitle || ""}
              onChange={(e) => update({ subtitle: e.target.value })}
              className="rounded-xl text-sm"
            />
          </label>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground">Elemente ({items.length})</span>
            <Button type="button" variant="outline" size="sm" onClick={addItem} className="h-7 text-xs rounded-lg">
              <Plus className="size-3.5 mr-1" />
              Adaugă întrebare
            </Button>
          </div>

          <div className="space-y-3">
            {items.map((it: any, idx: number) => (
              <div key={it.id || idx} className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Element #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => deleteItem(idx)}
                    className="text-destructive hover:opacity-80 p-1"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <Input
                  value={it.question || ""}
                  onChange={(e) => updateItem(idx, { question: e.target.value })}
                  placeholder="Întrebare..."
                  className="rounded-lg h-8 text-xs font-semibold"
                />
                <Textarea
                  value={it.answer || ""}
                  onChange={(e) => updateItem(idx, { answer: e.target.value })}
                  placeholder="Răspuns..."
                  rows={3}
                  className="rounded-lg text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (block.type === "split_media") {
    const bullets = Array.isArray(data.bullets) ? data.bullets.join("\n") : "";

    return (
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Titlu secțiune</span>
            <Input
              value={data.title || ""}
              onChange={(e) => update({ title: e.target.value })}
              className="rounded-xl text-sm font-semibold"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Badge / Etichetă</span>
            <Input
              value={data.badge || ""}
              onChange={(e) => update({ badge: e.target.value })}
              className="rounded-xl text-sm"
              placeholder="ex: Proiect European"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Poziție imagine</span>
            <select
              value={data.mediaPosition || "right"}
              onChange={(e) => update({ mediaPosition: e.target.value })}
              className="h-9 rounded-xl border border-input bg-card px-3 text-sm font-medium"
            >
              <option value="right">Imagine în Dreapta (Standard)</option>
              <option value="left">Imagine în Stânga</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">URL Imagine</span>
            <Input
              value={data.imageUrl || ""}
              onChange={(e) => update({ imageUrl: e.target.value })}
              className="rounded-xl text-sm font-mono"
              placeholder="/images/liceu1_1.jpg"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-foreground/80">Descriere</span>
          <Textarea
            value={data.description || ""}
            onChange={(e) => update({ description: e.target.value })}
            rows={3}
            className="rounded-xl text-sm"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-foreground/80">Puncte cheie / Bife (câte una pe rând)</span>
          <Textarea
            value={bullets}
            onChange={(e) =>
              update({
                bullets: e.target.value
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            rows={3}
            className="rounded-xl text-sm font-mono"
            placeholder="Punctul 1&#10;Punctul 2&#10;Punctul 3"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            value={data.linkText || ""}
            onChange={(e) => update({ linkText: e.target.value })}
            placeholder="Text buton (ex: Află mai multe)"
            className="rounded-xl text-sm"
          />
          <Input
            value={data.linkUrl || ""}
            onChange={(e) => update({ linkUrl: e.target.value })}
            placeholder="URL buton (ex: /contact)"
            className="rounded-xl text-sm font-mono"
          />
        </div>
      </div>
    );
  }

  if (block.type === "documents") {
    const docs = Array.isArray(data.documents) ? data.documents : [];

    const addDoc = () => {
      const next = [
        ...docs,
        {
          id: `doc-${Date.now()}`,
          title: "Document Nou",
          fileUrl: "/documents/document.pdf",
          fileType: "PDF",
          fileSize: "1.0 MB",
        },
      ];
      update({ documents: next });
    };

    const updateDoc = (idx: number, patch: Record<string, any>) => {
      const next = [...docs];
      next[idx] = { ...next[idx], ...patch };
      update({ documents: next });
    };

    const deleteDoc = (idx: number) => {
      const next = docs.filter((_: any, i: number) => i !== idx);
      update({ documents: next });
    };

    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Titlu secțiune documente</span>
            <Input
              value={data.title || ""}
              onChange={(e) => update({ title: e.target.value })}
              className="rounded-xl text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-foreground/80">Subtitlu</span>
            <Input
              value={data.subtitle || ""}
              onChange={(e) => update({ subtitle: e.target.value })}
              className="rounded-xl text-sm"
            />
          </label>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground">Documente ({docs.length})</span>
            <Button type="button" variant="outline" size="sm" onClick={addDoc} className="h-7 text-xs rounded-lg">
              <Plus className="size-3.5 mr-1" />
              Adaugă document
            </Button>
          </div>

          <div className="space-y-3">
            {docs.map((d: any, idx: number) => (
              <div key={d.id || idx} className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Fișier #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => deleteDoc(idx)}
                    className="text-destructive hover:opacity-80 p-1"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <Input
                  value={d.title || ""}
                  onChange={(e) => updateDoc(idx, { title: e.target.value })}
                  placeholder="Titlu document"
                  className="rounded-lg h-8 text-xs font-semibold"
                />
                <Input
                  value={d.fileUrl || ""}
                  onChange={(e) => updateDoc(idx, { fileUrl: e.target.value })}
                  placeholder="URL Fișier / Cale (ex: /documents/fisier.pdf)"
                  className="rounded-lg h-8 text-xs font-mono"
                />
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    value={d.fileType || ""}
                    onChange={(e) => updateDoc(idx, { fileType: e.target.value })}
                    placeholder="Tip (PDF, DOCX)"
                    className="rounded-lg h-8 text-xs"
                  />
                  <Input
                    value={d.fileSize || ""}
                    onChange={(e) => updateDoc(idx, { fileSize: e.target.value })}
                    placeholder="Mărime (ex: 1.5 MB)"
                    className="rounded-lg h-8 text-xs"
                  />
                  <Input
                    value={d.date || ""}
                    onChange={(e) => updateDoc(idx, { date: e.target.value })}
                    placeholder="Dată (ex: 2024)"
                    className="rounded-lg h-8 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (block.type === "cta") {
    return (
      <div className="space-y-3">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-foreground/80">Titlu CTA (apel la acțiune)</span>
          <Input
            value={data.title || ""}
            onChange={(e) => update({ title: e.target.value })}
            className="rounded-xl text-sm font-semibold"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-foreground/80">Descriere</span>
          <Input
            value={data.description || ""}
            onChange={(e) => update({ description: e.target.value })}
            className="rounded-xl text-sm"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            value={data.primaryButtonText || ""}
            onChange={(e) => update({ primaryButtonText: e.target.value })}
            placeholder="Text buton principal"
            className="rounded-xl text-sm font-semibold"
          />
          <Input
            value={data.primaryButtonUrl || ""}
            onChange={(e) => update({ primaryButtonUrl: e.target.value })}
            placeholder="URL buton principal"
            className="rounded-xl text-sm font-mono"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            value={data.secondaryButtonText || ""}
            onChange={(e) => update({ secondaryButtonText: e.target.value })}
            placeholder="Text buton secundar (opțional)"
            className="rounded-xl text-sm"
          />
          <Input
            value={data.secondaryButtonUrl || ""}
            onChange={(e) => update({ secondaryButtonUrl: e.target.value })}
            placeholder="URL buton secundar (opțional)"
            className="rounded-xl text-sm font-mono"
          />
        </div>
      </div>
    );
  }

  return null;
}
