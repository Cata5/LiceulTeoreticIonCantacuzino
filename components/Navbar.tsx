"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, Menu, Phone, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";
import { cn } from "@/lib/utils";
import type { SettingsData } from "@/lib/types";

interface NavbarProps {
  data: SettingsData;
}

const quickLinks = [
  { title: "Admitere", href: "/oferta-educationala" },
  { title: "Orar", href: "/orar" },
  { title: "Clase", href: "/clase" },
  { title: "Rezultate", href: "/rezultate" },
  { title: "Documente", href: "/documente" },
  { title: "E-learning", href: "/elearning" },
  { title: "Orientare", href: "/orientare" },
];

export default function Navbar({ data }: NavbarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { site, navbar } = data;
  const topBarLinks =
    Array.isArray(navbar.topBarLinks) && navbar.topBarLinks.length > 0
      ? navbar.topBarLinks
      : quickLinks;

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
    <header ref={menuRef} className="sticky top-0 z-50">
      {/* Utility bar: practical links and contact information */}
      <div className="bg-primary-dark text-white">
        <div className="mx-auto flex h-10 w-full max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <a
              href={`tel:${site.contact.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex items-center gap-1.5 truncate text-white/85 transition-colors hover:text-white"
            >
              <Phone className="size-3.5 shrink-0" />
              {site.contact.phone}
            </a>
            <a
              href={`mailto:${site.contact.email}`}
              className="hidden items-center gap-1.5 truncate text-white/85 transition-colors hover:text-white md:inline-flex"
            >
              <Mail className="size-3.5 shrink-0" />
              {site.contact.email}
            </a>
          </div>
          <nav aria-label="Resurse utile" className="hidden items-center gap-4 lg:flex xl:gap-5">
            {topBarLinks.map((item, idx) => (
              <Link
                key={`${item.href}-${idx}`}
                href={item.href}
                className="text-white/85 transition-colors hover:text-white"
              >
                {item.title}
              </Link>
            ))}
            <a
              href={site.social.facebook}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-white/85 transition-colors hover:text-white"
            >
              Facebook
              <ArrowUpRight className="size-3.5" />
            </a>
          </nav>
        </div>
      </div>

      {/* Main bar: logo + school name + navigation */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3"
            aria-label="Liceul Teoretic Ion Cantacuzino – Acasă"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveRuntimeAssetPath(navbar.logoDesktopLight)}
              alt=""
              aria-hidden="true"
              width={56}
              height={56}
              className="h-14 w-auto shrink-0 object-contain"
            />
          </Link>

          <nav aria-label="Navigație principală" className="hidden items-center gap-1 xl:flex">
            {navbar.links.map((item) => {
              const active =
                item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    active && "bg-green-100 text-green-900"
                  )}
                >
                  {item.title}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild className="hidden xl:inline-flex">
              <Link href="/oferta-educationala">Admitere</Link>
            </Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label={isOpen ? "Închide meniul" : "Deschide meniul"}
              aria-expanded={isOpen}
              aria-controls="meniu-mobil"
              className="xl:hidden"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="meniu-mobil"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-b border-border bg-card shadow-md xl:hidden"
          >
            <nav
              aria-label="Navigație mobilă"
              className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6"
            >
              {navbar.links.map((item) => {
                const active =
                  item.href === "/" ? pathname === item.href : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-4 py-3 text-base font-medium transition-colors",
                      active
                        ? "bg-green-100 text-green-900"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    {item.title}
                  </Link>
                );
              })}

              <p className="px-4 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Resurse utile
              </p>
              <div className="flex flex-wrap gap-2 px-4 pb-2">
                {quickLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="rounded-lg border border-border bg-white px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>

              <div className="border-t border-border px-4 pb-2 pt-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Contact</p>
                <p className="mt-1">{site.contact.address}</p>
                <p>
                  <a href={`tel:${site.contact.phone.replace(/[^\d+]/g, "")}`} className="hover:text-primary">
                    {site.contact.phone}
                  </a>
                </p>
                <p>
                  <a href={`mailto:${site.contact.email}`} className="hover:text-primary">
                    {site.contact.email}
                  </a>
                </p>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
