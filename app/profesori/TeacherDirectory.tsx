"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";

import type { TeacherItem } from "@/lib/types";

function getInitials(name: string) {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function TeacherDirectory({ teachers }: { teachers: TeacherItem[] }) {
  const [activeRole, setActiveRole] = useState<string>("Toate");
  const [search, setSearch] = useState("");

  // Derive unique, sorted roles for the filter
  const roles = [
    "Toate",
    ...Array.from(new Set(teachers.map((t) => t.role).filter(Boolean) as string[])).sort(),
  ];

  // Filter the teachers data
  const filteredTeachers = teachers.filter(
    (t) =>
      (activeRole === "Toate" || t.role === activeRole) &&
      (
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.subject.toLowerCase().includes(search.toLowerCase())
      )
  );

  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -340, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 340, behavior: "smooth" });
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. Filter Section - Editorial Look */}
      <div className="border-b border-border/50 pb-6">
        <h3 className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Filtrare după tip/funcție
        </h3>
        <div className="mb-4 max-w-md">
          <Input
            placeholder="Caută după nume sau disciplină..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-background"
          />
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          {roles.map((role) => (
            <button
              key={role}
              onClick={() => setActiveRole(role)}
              className={`text-sm tracking-wide transition-colors duration-300 ${
                activeRole === role
                  ? "border-b border-foreground font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Carousel Section */}
      <div className="relative">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-lg font-medium text-muted-foreground">
            {filteredTeachers.length}{" "}
            {filteredTeachers.length === 1 ? "profesor listat" : "profesori listați"}
          </p>
          
          {/* Custom Carousel Navigation */}
          <div className="flex gap-2">
            <button
              onClick={scrollLeft}
              className="group flex h-10 w-10 items-center justify-center border border-border/50 bg-background transition-colors hover:border-green-800 hover:bg-green-800 hover:text-white dark:hover:border-green-700 dark:hover:bg-green-700"
              aria-label="Scroll left"
            >
              <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
            </button>
            <button
              onClick={scrollRight}
              className="group flex h-10 w-10 items-center justify-center border border-border/50 bg-background transition-colors hover:border-green-800 hover:bg-green-800 hover:text-white dark:hover:border-green-700 dark:hover:bg-green-700"
              aria-label="Scroll right"
            >
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Carousel Viewport */}
        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-8"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {filteredTeachers.length === 0 && (
            <div className="flex min-h-[400px] w-full items-center justify-center rounded-xl border border-border/50 bg-muted/10 p-10 text-center text-xl font-medium text-muted-foreground">
              Nu a fost găsit niciun profesor pentru această selecție.
            </div>
          )}

          {filteredTeachers.map((teacher) => (
            <div
              key={teacher.id}
              className="group relative flex w-full min-w-[280px] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-border/50 bg-background transition duration-300 hover:-translate-y-0.5 hover:border-green-700/40 hover:shadow-green-700/10"
            >
              {/* Image Container with editorial crop */}
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted/30">
                {teacher.image && teacher.image.trim().length > 0 ? (
                  <Image
                    src={teacher.image}
                    alt={teacher.name}
                    fill
                    className="object-cover grayscale"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-muted/40">
                    <span className="text-[4rem] font-light tracking-tighter text-muted-foreground/30">
                      {getInitials(teacher.name)}
                    </span>
                  </div>
                )}
              </div>

              {/* Editorial Content Block */}
              <div className="relative flex min-h-[140px] flex-col justify-between border-t border-border/30 bg-card p-5">
                <div>
                  {/* Subject & Role */}
                  <div className="mb-3 flex flex-wrap gap-1">
                    <span className="block text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                      {teacher.subject}
                    </span>
                    {teacher.role && (
                      <>
                        <span className="hidden text-[0.65rem] text-muted-foreground/50 sm:inline">•</span>
                        <span className="block text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted-foreground/70">
                          {teacher.role}
                        </span>
                      </>
                    )}
                  </div>
                  
                  {/* Teacher Name */}
                  <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                    {teacher.name}
                  </h3>
                </div>
                
                {/* Reveal on hover details */}
                {teacher.email && (
                  <div className="mt-4 opacity-70 transition-opacity duration-300 group-hover:opacity-100">
                    <a
                      href={`mailto:${teacher.email}`}
                      className="inline-block border-b border-transparent text-xs uppercase tracking-wider text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
                    >
                      Contact →
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
