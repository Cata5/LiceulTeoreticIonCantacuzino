"use client";

import Link from "next/link";
import { MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { SettingsData } from "@/lib/types";

interface StickyMobileBarProps {
  data: SettingsData;
}

export default function StickyMobileBar({ data }: StickyMobileBarProps) {
  const phone = data.site.contact.phone;
  const phoneClean = phone.replace(/[^\d+]/g, "");

  return (
    <aside
      aria-label="Acțiuni rapide mobile"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-md px-4 py-2.5 shadow-lg md:hidden pb-[max(0.625rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-center gap-2 max-w-md mx-auto">
        <Button
          asChild
          variant="default"
          size="sm"
          className="flex-1 rounded-xl h-10 text-xs font-semibold shadow-sm"
        >
          <a href={`tel:${phoneClean}`} aria-label={`Apelează secretariatul la ${phone}`}>
            <Phone className="mr-1.5 size-4" />
            Sună secretariatul
          </a>
        </Button>

        <Button
          asChild
          variant="outline"
          size="sm"
          className="flex-1 rounded-xl h-10 text-xs font-semibold"
        >
          <Link href="/contact" aria-label="Mergi la pagina de contact și locație">
            <MapPin className="mr-1.5 size-4 text-primary" />
            Locație & Mesaj
          </Link>
        </Button>
      </div>
    </aside>
  );
}
