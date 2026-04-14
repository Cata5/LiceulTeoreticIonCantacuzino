"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";
import { cn } from "@/lib/utils";
import type { SettingsData } from "@/lib/types";

interface NavbarProps {
  data: SettingsData["navbar"];
}

export default function Navbar({ data }: NavbarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleScroll() {
      setIsOpen(false);
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll, { passive: true });
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isOpen]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsOpen(false);
  }, [pathname]);

  return (
    <header
      ref={menuRef}
      className="fixed left-1/2 top-3 z-50 w-[calc(100%-1rem)] max-w-6xl -translate-x-1/2 rounded-3xl bg-background/60 shadow-[0_12px_35px_rgba(15,23,42,0.12)] backdrop-blur-2xl supports-[backdrop-filter]:bg-background/60 dark:bg-background/50 sm:w-[calc(100%-2rem)] lg:top-4"
    >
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
            const active = item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  active &&
                    "border border-emerald-700/20 bg-emerald-700 text-white shadow-sm ring-1 ring-emerald-700/10 dark:border-emerald-400/30 dark:bg-emerald-500 dark:text-slate-950 dark:ring-emerald-400/20"
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="secondary"
            size="icon"
            aria-label={isOpen ? "Inchide Meniu" : "Meniu mobil"}
            className="lg:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden border-t border-border/10 bg-background/5 lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 pb-6 pt-4 sm:px-6">
              {data.links.map((item, i) => {
                const active = item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 15 }}
                    transition={{ delay: i * 0.05, duration: 0.2 }}
                  >
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "group relative flex items-center rounded-2xl px-5 py-3.5 text-base font-medium transition-colors",
                        active
                          ? "border border-emerald-700/20 bg-emerald-700 text-white shadow-sm dark:border-emerald-400/30 dark:bg-emerald-500 dark:text-slate-950"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {item.title}
                      {active && (
                        <span className="absolute left-0 top-1/2 h-1/2 w-1 -translate-y-1/2 rounded-r-full bg-emerald-200 dark:bg-slate-950" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

