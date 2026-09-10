"use client";

import { useMemo, type ChangeEvent } from "react";
import {
  Building2,
  CalendarClock,
  Globe,
  Mail,
  MapPin,
  Phone,
  Share2,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  isJsonObject,
  type JsonValue,
  type PathSegment,
} from "@/lib/admin-editor";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";

interface SettingsGeneralEditorProps {
  data: JsonValue | undefined;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
  onFileBrowseUpload?: (path: PathSegment[], file: File) => Promise<void>;
  isPathUploading?: (path: PathSegment[]) => boolean;
}

export function SettingsGeneralEditor({
  data,
  onValueChange,
  onFileBrowseUpload,
  isPathUploading,
}: SettingsGeneralEditorProps) {
  const rootObj = useMemo(() => (isJsonObject(data) ? data : {}), [data]);
  const siteObj = useMemo(
    () => (isJsonObject(rootObj.site) ? rootObj.site : {}),
    [rootObj]
  );
  const contactObj = useMemo(
    () => (isJsonObject(siteObj.contact) ? siteObj.contact : {}),
    [siteObj]
  );
  const socialObj = useMemo(
    () => (isJsonObject(siteObj.social) ? siteObj.social : {}),
    [siteObj]
  );

  const getString = (obj: Record<string, JsonValue>, key: string) =>
    typeof obj[key] === "string" ? (obj[key] as string) : "";

  const handleSiteChange = (key: string, value: string) => {
    onValueChange(["site", key], value);
  };

  const handleContactChange = (key: string, value: string) => {
    onValueChange(["site", "contact", key], value);
  };

  const handleSocialChange = (key: string, value: string) => {
    onValueChange(["site", "social", key], value);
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

  const ogImagePath: PathSegment[] = ["site", "ogImage"];
  const isOgUploading = isPathUploading?.(ogImagePath) ?? false;
  const currentOgImage = getString(siteObj, "ogImage");

  return (
    <div className="space-y-8">
      {/* 1. Date de Contact & Secretariat */}
      <Card className="rounded-2xl border-border/80 bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3 border-b border-border/60 pb-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Phone className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">
              Date Oficiale de Contact & Secretariat
            </h3>
            <p className="text-xs text-muted-foreground">
              Aceste informații se afișează în antet, în subsolul site-ului (footer) și în pagina publică de Contact.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80 flex items-center gap-1.5">
              <Phone className="size-3.5 text-muted-foreground" />
              Telefon Secretariat (Principal)
            </span>
            <Input
              value={getString(contactObj, "phone")}
              onChange={(e) => handleContactChange("phone", e.target.value)}
              placeholder="(+40 248) 282 250"
              className="h-10 rounded-xl"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80 flex items-center gap-1.5">
              <Phone className="size-3.5 text-muted-foreground" />
              Telefon Secundar / RDS
            </span>
            <Input
              value={getString(contactObj, "rds")}
              onChange={(e) => handleContactChange("rds", e.target.value)}
              placeholder="(+40 348) 430 078"
              className="h-10 rounded-xl"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80 flex items-center gap-1.5">
              <Mail className="size-3.5 text-muted-foreground" />
              Adresă Email Oficială
            </span>
            <Input
              type="email"
              value={getString(contactObj, "email")}
              onChange={(e) => handleContactChange("email", e.target.value)}
              placeholder="liceulteoreticioncantacuzino@yahoo.com"
              className="h-10 rounded-xl"
            />
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-foreground/80 flex items-center gap-1.5">
              <MapPin className="size-3.5 text-muted-foreground" />
              Adresă Sediul Liceului
            </span>
            <Input
              value={getString(contactObj, "address")}
              onChange={(e) => handleContactChange("address", e.target.value)}
              placeholder="Str. Dr. Carol Davila, nr. 1, Cartier Gavana III, Pitești, Argeș"
              className="h-10 rounded-xl"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80 flex items-center gap-1.5">
              Cod Poștal
            </span>
            <Input
              value={getString(contactObj, "postalCode")}
              onChange={(e) => handleContactChange("postalCode", e.target.value)}
              placeholder="110286"
              className="h-10 rounded-xl"
            />
          </label>
        </div>

        {/* Programe de lucru */}
        <div className="mt-6 border-t border-border/60 pt-5">
          <div className="flex items-center gap-2 mb-4">
            <CalendarClock className="size-4 text-primary" />
            <h4 className="text-sm font-bold text-foreground">Programe de Lucru & Audiențe</h4>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Program Secretariat
              </span>
              <Input
                value={getString(contactObj, "scheduleSecretariat")}
                onChange={(e) => handleContactChange("scheduleSecretariat", e.target.value)}
                placeholder="Luni – Vineri: 08:00 – 16:00"
                className="h-10 rounded-xl"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Audiențe Conducere
              </span>
              <Input
                value={getString(contactObj, "scheduleAudiente")}
                onChange={(e) => handleContactChange("scheduleAudiente", e.target.value)}
                placeholder="Marți & Joi: 11:00 – 13:00"
                className="h-10 rounded-xl"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Eliberare Acte & Relații cu Publicul
              </span>
              <Input
                value={getString(contactObj, "schedulePublic")}
                onChange={(e) => handleContactChange("schedulePublic", e.target.value)}
                placeholder="Luni – Joi: 10:00 – 14:00"
                className="h-10 rounded-xl"
              />
            </label>
          </div>
        </div>
      </Card>

      {/* 2. Rețele Sociale & Platforme Externe */}
      <Card className="rounded-2xl border-border/80 bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3 border-b border-border/60 pb-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Share2 className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">
              Rețele Sociale & Platforme Educaționale
            </h3>
            <p className="text-xs text-muted-foreground">
              Link-urile directe către platformele externe asociate liceului (Moodle, Cisco, Facebook etc.).
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">
              Pagină Oficială Facebook
            </span>
            <Input
              value={getString(socialObj, "facebook")}
              onChange={(e) => handleSocialChange("facebook", e.target.value)}
              placeholder="https://www.facebook.com/..."
              className="h-10 rounded-xl font-mono text-xs"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">
              Platformă Moodle Cantacuzino
            </span>
            <Input
              value={getString(socialObj, "moodle")}
              onChange={(e) => handleSocialChange("moodle", e.target.value)}
              placeholder="https://liceulteoreticioncantacuzino.ro/moodlecantacuzino/"
              className="h-10 rounded-xl font-mono text-xs"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">
              Portal Orientare Școlară & Profesională
            </span>
            <Input
              value={getString(socialObj, "orientare")}
              onChange={(e) => handleSocialChange("orientare", e.target.value)}
              placeholder="https://osp.evolearn.info/"
              className="h-10 rounded-xl font-mono text-xs"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">
              Cisco Networking Academy
            </span>
            <Input
              value={getString(socialObj, "cisco")}
              onChange={(e) => handleSocialChange("cisco", e.target.value)}
              placeholder="https://www.netacad.com/"
              className="h-10 rounded-xl font-mono text-xs"
            />
          </label>
        </div>
      </Card>

      {/* 3. Identitate & SEO */}
      <Card className="rounded-2xl border-border/80 bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3 border-b border-border/60 pb-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Globe className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">
              Identitate Instituțională & SEO
            </h3>
            <p className="text-xs text-muted-foreground">
              Denumirea oficială a site-ului, adresa web și descrierea folosită de motoarele de căutare (Google).
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Nume Oficial / Titlu Site
              </span>
              <Input
                value={getString(siteObj, "name")}
                onChange={(e) => handleSiteChange("name", e.target.value)}
                placeholder="Liceul Teoretic Ion Cantacuzino"
                className="h-10 rounded-xl font-medium"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground/80">
                Adresă Web Oficială (URL)
              </span>
              <Input
                value={getString(siteObj, "url")}
                onChange={(e) => handleSiteChange("url", e.target.value)}
                placeholder="https://liceulteoreticioncantacuzino.ro"
                className="h-10 rounded-xl font-mono text-xs"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground/80">
              Descriere Generală Site (Meta Description)
            </span>
            <Textarea
              value={getString(siteObj, "description")}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) => handleSiteChange("description", e.target.value)}
              placeholder="Descriere concisă a liceului și ofertei educaționale..."
              rows={3}
              className="rounded-xl leading-relaxed text-sm"
            />
          </label>

          {/* OG Image */}
          <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-muted/20 p-4">
            <span className="text-xs font-semibold text-foreground/80">
              Imagine de Previzualizare Social Media (OpenGraph Image)
            </span>
            <p className="text-xs text-muted-foreground">
              Imaginea care apare atunci când linkul site-ului este trimis pe WhatsApp, Facebook sau alte rețele.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Input
                value={currentOgImage}
                onChange={(e) => handleSiteChange("ogImage", e.target.value)}
                placeholder="/images/liceu1_1.jpg"
                className="h-10 max-w-md rounded-xl font-mono text-xs"
              />

              {onFileBrowseUpload && (
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageFileChange(e, ogImagePath)}
                    disabled={isOgUploading}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-10 rounded-xl pointer-events-none"
                    disabled={isOgUploading}
                  >
                    <Upload className="mr-2 size-4" />
                    {isOgUploading ? "Se încarcă..." : "Încarcă imagine"}
                  </Button>
                </label>
              )}

              {currentOgImage && (
                <div className="relative size-10 overflow-hidden rounded-lg border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveRuntimeAssetPath(currentOgImage)}
                    alt="OG Preview"
                    className="size-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
