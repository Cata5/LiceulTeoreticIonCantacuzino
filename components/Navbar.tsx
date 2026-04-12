"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";
import { cn } from "@/lib/utils";
import type { SettingsData } from "@/lib/types";

interface NavbarProps {
  data: SettingsData["navbar"];
}

export default function Navbar({ data }: NavbarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed left-1/2 top-3 z-50 w-[calc(100%-1rem)] max-w-6xl -translate-x-1/2 rounded-3xl border border-white/15 bg-background/60 shadow-[0_12px_35px_rgba(15,23,42,0.12)] backdrop-blur-2xl supports-[backdrop-filter]:bg-background/60 dark:border-white/10 dark:bg-background/50 sm:w-[calc(100%-2rem)] lg:top-4">
      <div className="mx-auto flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center" aria-label="Liceul Teoretic Ion Cantacuzino">
          <span className="inline-flex items-center">
            <span className="hidden items-center sm:inline-flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveRuntimeAssetPath(data.logoDesktopLight)}
                alt="Liceul Teoretic Ion Cantacuzino"
                width={210}
                height={40}
                className="h-9 w-auto dark:hidden sm:h-10"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveRuntimeAssetPath(data.logoDesktopDark)}
                alt=""
                aria-hidden="true"
                width={210}
                height={40}
                className="hidden h-9 w-auto dark:block sm:h-10"
              />
            </span>
            <span className="inline-flex items-center sm:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveRuntimeAssetPath(data.logoMobileLight)}
                alt="Liceul Teoretic Ion Cantacuzino"
                width={170}
                height={34}
                className="h-8 w-auto dark:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveRuntimeAssetPath(data.logoMobileDark)}
                alt=""
                aria-hidden="true"
                width={170}
                height={34}
                className="hidden h-8 w-auto dark:block"
              />
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {data.links.map((item) => {
            const active =
              item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground",
                  active && "bg-accent text-foreground"
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="secondary" size="icon" aria-label="Meniu mobil">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Navigation</SheetTitle>
                <SheetDescription>Acceseaza rapid toate sectiunile website-ului.</SheetDescription>
              </SheetHeader>
              <div className="mt-8 flex flex-col gap-1">
                {data.links.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === item.href
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground",
                        active && "bg-accent text-foreground"
                      )}
                    >
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
