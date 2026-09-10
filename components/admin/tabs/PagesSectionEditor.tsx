"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import {
  BookOpen,
  FileText,
  Home,
  Info,
  Layers,
  Mail,
  Scale,
  Sparkles,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CustomPagesEditor } from "./CustomPagesEditor";
import type { CustomPageItem } from "@/lib/types";
import {
  isJsonObject,
  type JsonValue,
  type PathSegment,
} from "@/lib/admin-editor";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";
import { cn } from "@/lib/utils";

interface PagesSectionEditorProps {
  data: JsonValue | undefined;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onFileBrowseUpload?: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading?: (path: PathSegment[]) => boolean;
}

type PageKey =
  | "home"
  | "ofertaEducationala"
  | "contact"
  | "termeniSiConditii"
  | "customPages";

export function PagesSectionEditor({
  data,
  onValueChange,
  onFileBrowseUpload,
  isPathUploading,
}: PagesSectionEditorProps) {
  const [activePage, setActivePage] = useState<PageKey>("home");

  const rootObj = useMemo(() => (isJsonObject(data) ? data : {}), [data]);
  const customPages = useMemo(() => {
    if (Array.isArray(rootObj.customPages)) {
      return rootObj.customPages as unknown as CustomPageItem[];
    }
    return [];
  }, [rootObj]);
  const homeObj = useMemo(
    () => (isJsonObject(rootObj.home) ? rootObj.home : {}),
    [rootObj]
  );
  const homeHeroObj = useMemo(
    () => (isJsonObject(homeObj.hero) ? homeObj.hero : {}),
    [homeObj]
  );
  const homeAboutObj = useMemo(
    () => (isJsonObject(homeObj.aboutOverview) ? homeObj.aboutOverview : {}),
    [homeObj]
  );

  const ofertaObj = useMemo(
    () =>
      isJsonObject(rootObj.ofertaEducationala)
        ? rootObj.ofertaEducationala
        : {},
    [rootObj]
  );

  const contactObj = useMemo(
    () => (isJsonObject(rootObj.contact) ? rootObj.contact : {}),
    [rootObj]
  );

  const termeniObj = useMemo(
    () =>
      isJsonObject(rootObj.termeniSiConditii)
        ? rootObj.termeniSiConditii
        : {},
    [rootObj]
  );

  const getString = (obj: Record<string, JsonValue>, key: string) =>
    typeof obj[key] === "string" ? (obj[key] as string) : "";

  const handleFieldChange = (path: PathSegment[], value: string) => {
    onValueChange(path, value);
  };

  const handleImageFileChange = async (
    e: ChangeEvent<HTMLInputElement>,
    path: PathSegment[]
  ) => {
    const file = e.target.files?.[0];
    if (!file || !onFileBrowseUpload) return;
    await onFileBrowseUpload(path, file);
    e.target.value = "";
  };

  const renderImageUploader = (
    label: string,
    currentValue: string,
    path: PathSegment[]
  ) => {
    const isUploading = isPathUploading?.(path) ?? false;

    return (
      <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-muted/20 p-4">
        <span className="text-xs font-semibold text-foreground/80">{label}</span>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            value={currentValue}
            onChange={(e) => handleFieldChange(path, e.target.value)}
            placeholder="/images/liceu1_1.jpg"
            className="h-10 max-w-md rounded-xl font-mono text-xs"
          />

          {onFileBrowseUpload && (
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageFileChange(e, path)}
                disabled={isUploading}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 rounded-xl pointer-events-none"
                disabled={isUploading}
              >
                <Upload className="mr-2 size-4" />
                {isUploading ? "Se încarcă..." : "Încarcă imagine"}
              </Button>
            </label>
          )}

          {currentValue && (
            <div className="relative size-10 overflow-hidden rounded-lg border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveRuntimeAssetPath(currentValue)}
                alt="Preview"
                className="size-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={activePage === "home" ? "default" : "outline"}
            size="sm"
            onClick={() => setActivePage("home")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Home className="mr-2 size-4" />
            Pagina Principală (Acasă)
          </Button>

          <Button
            type="button"
            variant={activePage === "ofertaEducationala" ? "default" : "outline"}
            size="sm"
            onClick={() => setActivePage("ofertaEducationala")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <BookOpen className="mr-2 size-4" />
            Ofertă Educațională
          </Button>

          <Button
            type="button"
            variant={activePage === "contact" ? "default" : "outline"}
            size="sm"
            onClick={() => setActivePage("contact")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Mail className="mr-2 size-4" />
            Pagina Contact (Antet)
          </Button>

          <Button
            type="button"
            variant={activePage === "termeniSiConditii" ? "default" : "outline"}
            size="sm"
            onClick={() => setActivePage("termeniSiConditii")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Scale className="mr-2 size-4" />
            Termeni și Condiții
          </Button>

          <Button
            type="button"
            variant={activePage === "customPages" ? "default" : "outline"}
            size="sm"
            onClick={() => setActivePage("customPages")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Layers className="mr-2 size-4" />
            Pagini Personalizate ({customPages.length})
          </Button>
        </div>
      </div>

      {/* 1. HOME PAGE */}
      {activePage === "home" && (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Aici editați textele primordiale de pe prima pagină: bannerul Hero (titlu mare, citat de inspirație, descriere, insignă) și secțiunea introductivă „Despre liceu”.
            </p>
          </div>

          <Card className="rounded-2xl border-border/80 bg-card p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <Sparkles className="size-4 text-primary" />
              <h3 className="text-base font-bold text-foreground">Banner Hero (Antet Homepage)</h3>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground/80">
                  Titlu Mare
                </span>
                <Input
                  value={getString(homeHeroObj, "title")}
                  onChange={(e) => handleFieldChange(["home", "hero", "title"], e.target.value)}
                  placeholder="Liceul Teoretic Ion Cantacuzino"
                  className="h-10 rounded-xl font-medium"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground/80">
                  Insignă / Badge Superior
                </span>
                <Input
                  value={getString(homeHeroObj, "badge")}
                  onChange={(e) => handleFieldChange(["home", "hero", "badge"], e.target.value)}
                  placeholder="✦ Învățământ liceal și postliceal · Pitești, Argeș"
                  className="h-10 rounded-xl"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Citat / Tagline Cantacuzino
              </span>
              <Input
                value={getString(homeHeroObj, "tagline")}
                onChange={(e) => handleFieldChange(["home", "hero", "tagline"], e.target.value)}
                placeholder="„Fii precum o stea, având propria ta lege și propria ta traiectorie” – Ion Cantacuzino"
                className="h-10 rounded-xl italic font-serif"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Descriere Detaliată Hero
              </span>
              <Textarea
                value={getString(homeHeroObj, "description")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["home", "hero", "description"], e.target.value)
                }
                placeholder="Învățământ liceal și postliceal de sănătate..."
                rows={3}
                className="rounded-xl leading-relaxed text-sm"
              />
            </label>

            {renderImageUploader(
              "Imagine de Fundal Hero",
              getString(homeHeroObj, "image"),
              ["home", "hero", "image"]
            )}
          </Card>

          <Card className="rounded-2xl border-border/80 bg-card p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <FileText className="size-4 text-primary" />
              <h3 className="text-base font-bold text-foreground">Secțiunea „Despre Liceu” (Homepage)</h3>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Titlu Secțiune
              </span>
              <Input
                value={getString(homeAboutObj, "title")}
                onChange={(e) => handleFieldChange(["home", "aboutOverview", "title"], e.target.value)}
                placeholder="Despre liceu"
                className="h-10 rounded-xl font-medium"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Paragraf Introductiv
              </span>
              <Textarea
                value={getString(homeAboutObj, "subtitle")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["home", "aboutOverview", "subtitle"], e.target.value)
                }
                placeholder="O instituție cu tradiție în învățământul sanitar din Argeș..."
                rows={3}
                className="rounded-xl leading-relaxed text-sm"
              />
            </label>
          </Card>
        </div>
      )}

      {/* 2. OFERTA EDUCATIONALA */}
      {activePage === "ofertaEducationala" && (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Aici editați antetul paginii de Ofertă Educațională. Specializările liceale și postliceale detaliate se administrează din tab-ul „Clase”.
            </p>
          </div>

          <Card className="rounded-2xl border-border/80 bg-card p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <BookOpen className="size-4 text-primary" />
              <h3 className="text-base font-bold text-foreground">Antet Pagină Ofertă Educațională</h3>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Titlu Pagină
              </span>
              <Input
                value={getString(ofertaObj, "title")}
                onChange={(e) => handleFieldChange(["ofertaEducationala", "title"], e.target.value)}
                placeholder="Ofertă educațională"
                className="h-10 rounded-xl font-medium"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Descriere Introductivă
              </span>
              <Textarea
                value={getString(ofertaObj, "description")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["ofertaEducationala", "description"], e.target.value)
                }
                placeholder="Alege traseul educațional potrivit: liceu sau postliceală."
                rows={3}
                className="rounded-xl leading-relaxed text-sm"
              />
            </label>

            {renderImageUploader(
              "Imagine Reprezentativă Ofertă",
              getString(ofertaObj, "image"),
              ["ofertaEducationala", "image"]
            )}
          </Card>
        </div>
      )}

      {/* 3. CONTACT PAGE */}
      {activePage === "contact" && (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold text-foreground">Notă importantă privind pagina de Contact</p>
              <p className="text-xs leading-relaxed text-muted-foreground mt-0.5">
                Aici editați doar titlul și mesajul de întâmpinare din antetul paginii <span className="font-mono font-bold text-foreground">/contact</span>.
                <br />
                Numerele de telefon, adresa de email, adresa liceului și orarele secretariatului se editează din tab-ul <span className="font-semibold text-primary">Setări</span>.
              </p>
            </div>
          </div>

          <Card className="rounded-2xl border-border/80 bg-card p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <Mail className="size-4 text-primary" />
              <h3 className="text-base font-bold text-foreground">Antet Pagină Contact</h3>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Titlu Antet
              </span>
              <Input
                value={getString(contactObj, "title")}
                onChange={(e) => handleFieldChange(["contact", "title"], e.target.value)}
                placeholder="Contact"
                className="h-10 rounded-xl font-medium"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Descriere Antet
              </span>
              <Textarea
                value={getString(contactObj, "description")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["contact", "description"], e.target.value)
                }
                placeholder="Ne puteți contacta telefonic, prin email sau direct la sediul liceului."
                rows={3}
                className="rounded-xl leading-relaxed text-sm"
              />
            </label>

            {renderImageUploader(
              "Imagine / Siglă Banner Contact",
              getString(contactObj, "image"),
              ["contact", "image"]
            )}
          </Card>
        </div>
      )}

      {/* 4. TERMENI SI CONDITII */}
      {activePage === "termeniSiConditii" && (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Aici editați clauzele legale și termenii de utilizare din pagina <span className="font-mono text-foreground font-semibold">/termeni-si-conditii</span>. Câmpurile sunt configurate ca paragrafe spațioase pentru o citire și redactare ușoară.
            </p>
          </div>

          <Card className="rounded-2xl border-border/80 bg-card p-6 shadow-sm space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground/80">
                  Titlu Document
                </span>
                <Input
                  value={getString(termeniObj, "title")}
                  onChange={(e) => handleFieldChange(["termeniSiConditii", "title"], e.target.value)}
                  placeholder="Termeni și Condiții"
                  className="h-10 rounded-xl font-medium"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground/80">
                  Descriere / Subtitlu
                </span>
                <Input
                  value={getString(termeniObj, "description")}
                  onChange={(e) => handleFieldChange(["termeniSiConditii", "description"], e.target.value)}
                  placeholder="Regulile și principiile de utilizare a site-ului web oficial..."
                  className="h-10 rounded-xl"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                1. Dispoziții Generale
              </span>
              <Textarea
                value={getString(termeniObj, "dispozitiiGenerale")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["termeniSiConditii", "dispozitiiGenerale"], e.target.value)
                }
                rows={4}
                className="rounded-xl leading-relaxed text-sm font-sans"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                2. Scopul Platformei
              </span>
              <Textarea
                value={getString(termeniObj, "scopulPlatformei")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["termeniSiConditii", "scopulPlatformei"], e.target.value)
                }
                rows={4}
                className="rounded-xl leading-relaxed text-sm font-sans"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                3. Drepturi de Proprietate Intelectuală
              </span>
              <Textarea
                value={getString(termeniObj, "proprietateIntelectuala")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["termeniSiConditii", "proprietateIntelectuala"], e.target.value)
                }
                rows={4}
                className="rounded-xl leading-relaxed text-sm font-sans"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                4. Acuratețea Informațiilor
              </span>
              <Textarea
                value={getString(termeniObj, "acurateteInformatii")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["termeniSiConditii", "acurateteInformatii"], e.target.value)
                }
                rows={4}
                className="rounded-xl leading-relaxed text-sm font-sans"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                5. Utilizare Acceptabilă
              </span>
              <Textarea
                value={getString(termeniObj, "utilizareAcceptabila")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["termeniSiConditii", "utilizareAcceptabila"], e.target.value)
                }
                rows={4}
                className="rounded-xl leading-relaxed text-sm font-sans"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                6. Contact & Sesizări
              </span>
              <Textarea
                value={getString(termeniObj, "contactLitigii")}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  handleFieldChange(["termeniSiConditii", "contactLitigii"], e.target.value)
                }
                rows={3}
                className="rounded-xl leading-relaxed text-sm font-sans"
              />
            </label>
          </Card>
        </div>
      )}

      {/* 5. CUSTOM MODULAR PAGES */}
      {activePage === "customPages" && (
        <CustomPagesEditor
          customPages={customPages}
          onChange={(updated) =>
            onValueChange(["customPages"], updated as unknown as JsonValue)
          }
          onFileBrowseUpload={onFileBrowseUpload}
          isPathUploading={isPathUploading}
        />
      )}
    </div>
  );
}
