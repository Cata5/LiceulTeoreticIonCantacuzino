"use client";

import { useState } from "react";
import { Compass, Settings } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { SettingsGeneralEditor } from "@/components/admin/tabs/SettingsGeneralEditor";
import { NavbarLinksEditor } from "@/components/admin/tabs/NavbarLinksEditor";
import { isJsonObject } from "@/lib/admin-editor";

export function SettingsTabEditor(props: AdminEntityTabProps) {
  const [activeSection, setActiveSection] = useState<"general" | "navbars">("general");

  const navbarData = isJsonObject(props.draftData) ? props.draftData.navbar : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-4">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={activeSection === "general" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveSection("general")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Settings className="mr-2 size-4" />
            Setări Generale & Contact
          </Button>

          <Button
            type="button"
            variant={activeSection === "navbars" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveSection("navbars")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Compass className="mr-2 size-4" />
            Bare de Navigație (Navbar)
          </Button>
        </div>
      </div>

      {activeSection === "general" ? (
        <SettingsGeneralEditor
          data={props.draftData}
          onValueChange={props.onValueChange}
          onFileBrowseUpload={props.onFileBrowseUpload}
          isPathUploading={props.isPathUploading}
        />
      ) : (
        <NavbarLinksEditor
          navbarData={navbarData}
          onValueChange={props.onValueChange}
          onFileBrowseUpload={props.onFileBrowseUpload}
          isPathUploading={props.isPathUploading}
        />
      )}
    </div>
  );
}

