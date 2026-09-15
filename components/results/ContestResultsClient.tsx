"use client";

import { useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Filter,
  GraduationCap,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  UserCheck,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ResultEntry } from "@/lib/types";

interface ContestResultsClientProps {
  initialResults: ResultEntry[];
}

function getAwardBadgeStyle(awardName?: string) {
  const norm = (awardName || "").toLowerCase();

  if (norm.includes("i") && !norm.includes("ii") && !norm.includes("iii")) {
    // Premiul I / Locul I
    return {
      badgeClass:
        "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-bold",
      accentBar: "from-amber-500/80 via-amber-400/40 to-transparent",
      icon: Trophy,
    };
  }

  if (norm.includes("ii") && !norm.includes("iii")) {
    // Premiul II / Locul II
    return {
      badgeClass:
        "border-slate-400/40 bg-slate-400/10 text-slate-700 dark:text-slate-300 font-bold",
      accentBar: "from-slate-400/80 via-slate-300/40 to-transparent",
      icon: Award,
    };
  }

  if (norm.includes("iii")) {
    // Premiul III / Locul III
    return {
      badgeClass:
        "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-400 font-bold",
      accentBar: "from-orange-500/80 via-orange-400/40 to-transparent",
      icon: Award,
    };
  }

  // Mențiune / Premiu Special / Calificare
  return {
    badgeClass:
      "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold",
    accentBar: "from-emerald-500/80 via-emerald-400/40 to-transparent",
    icon: Sparkles,
  };
}

export function ContestResultsClient({ initialResults }: ContestResultsClientProps) {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Extract distinct years sorted descending
  const availableYears = useMemo(() => {
    const set = new Set<number>();
    initialResults.forEach((r) => {
      if (typeof r.year === "number" && r.year > 1900) {
        set.add(r.year);
      }
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [initialResults]);

  // Extract distinct disciplines sorted alphabetically
  const availableDisciplines = useMemo(() => {
    const set = new Set<string>();
    initialResults.forEach((r) => {
      const disc = r.discipline || r.specializare;
      if (disc && disc.trim()) {
        set.add(disc.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ro"));
  }, [initialResults]);

  // Filtered results
  const filteredResults = useMemo(() => {
    return initialResults.filter((item) => {
      // Year filter
      if (selectedYear !== "all") {
        if (String(item.year) !== selectedYear) return false;
      }

      // Discipline filter
      if (selectedDiscipline !== "all") {
        const disc = item.discipline || item.specializare || "";
        if (disc.trim().toLowerCase() !== selectedDiscipline.toLowerCase()) return false;
      }

      // Text search
      const q = searchQuery.toLowerCase().trim();
      if (q.length > 0) {
        const title = (item.contestName || item.details || "").toLowerCase();
        const student = (item.student || "").toLowerCase();
        const mentor = (item.mentor || "").toLowerCase();
        const award = (item.award || item.promoted || "").toLowerCase();
        const stage = (item.stage || item.countyAverage || "").toLowerCase();
        const disc = (item.discipline || item.specializare || "").toLowerCase();
        const details = (item.details || "").toLowerCase();

        const matches =
          title.includes(q) ||
          student.includes(q) ||
          mentor.includes(q) ||
          award.includes(q) ||
          stage.includes(q) ||
          disc.includes(q) ||
          details.includes(q);

        if (!matches) return false;
      }

      return true;
    });
  }, [initialResults, selectedYear, selectedDiscipline, searchQuery]);

  const hasActiveFilters =
    selectedYear !== "all" || selectedDiscipline !== "all" || searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setSelectedYear("all");
    setSelectedDiscipline("all");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      {/* FILTER CONTROLS BAR */}
      <div className="rounded-2xl border border-border/80 bg-card/60 p-4 sm:p-5 shadow-xs backdrop-blur-sm space-y-4">
        {/* Row 1: Search & Year Selectors */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Caută după concurs, nume elev, profesor, premiu..."
              className="pl-10 pr-9 h-10 rounded-xl text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
                aria-label="Șterge căutarea"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Year Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-semibold text-muted-foreground mr-1 hidden sm:inline flex items-center gap-1">
              <Calendar className="size-3.5" /> An:
            </span>
            <Button
              size="sm"
              variant={selectedYear === "all" ? "default" : "outline"}
              onClick={() => setSelectedYear("all")}
              className="rounded-xl text-xs h-8 px-3"
            >
              Toți anii
            </Button>
            {availableYears.map((yr) => (
              <Button
                key={yr}
                size="sm"
                variant={selectedYear === String(yr) ? "default" : "outline"}
                onClick={() => setSelectedYear(String(yr))}
                className="rounded-xl text-xs h-8 px-3"
              >
                {yr}
              </Button>
            ))}
          </div>
        </div>

        {/* Row 2: Discipline Filter Pills */}
        {availableDisciplines.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60">
            <span className="text-xs font-semibold text-muted-foreground mr-1 flex items-center gap-1">
              <BookOpen className="size-3.5" /> Disciplină:
            </span>
            <button
              type="button"
              onClick={() => setSelectedDiscipline("all")}
              className={`text-xs px-2.5 py-1 rounded-lg transition-colors border font-medium ${
                selectedDiscipline === "all"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background/80 text-muted-foreground border-border hover:text-foreground hover:bg-muted/40"
              }`}
            >
              Toate
            </button>
            {availableDisciplines.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDiscipline(d)}
                className={`text-xs px-2.5 py-1 rounded-lg transition-colors border font-medium ${
                  selectedDiscipline === d
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background/80 text-muted-foreground border-border hover:text-foreground hover:bg-muted/40"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}

        {/* Active filter summary & reset */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
            <span>
              Rezultate găsite: <strong>{filteredResults.length}</strong> din{" "}
              {initialResults.length}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-7 text-xs text-primary gap-1 px-2"
            >
              <RotateCcw className="size-3" /> Resetează filtrele
            </Button>
          </div>
        )}
      </div>

      {/* RESULTS LIST / GRID */}
      {filteredResults.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center bg-card/40">
          <Trophy className="size-10 mx-auto text-muted-foreground/40 mb-3" />
          <h3 className="text-base font-bold text-foreground">Nu s-au găsit rezultate</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
            Nu există concursuri sau premii care să corespundă criteriilor selectate. Încercați să
            modificați termenul de căutare sau să resetați filtrele.
          </p>
          {hasActiveFilters && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleResetFilters}
              className="mt-4 rounded-xl text-xs"
            >
              <RotateCcw className="size-3.5 mr-1.5" /> Resetează toate filtrele
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredResults.map((item, idx) => {
            const contestName =
              item.contestName || item.details || "Olimpiadă / Concurs Școlar";
            const awardName = item.award || item.promoted || "Premiu / Distincție";
            const stageName = item.stage || item.countyAverage || "Etapă competițională";
            const disciplineName = item.discipline || item.specializare || "General";
            const style = getAwardBadgeStyle(awardName);
            const IconComponent = style.icon;

            return (
              <Card
                key={item.id || `${item.year}-${idx}`}
                className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                {/* Top color accent strip */}
                <span
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.accentBar}`}
                />

                <div className="space-y-3">
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {/* Award Badge with Clean Icon (NO EMOJIS) */}
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs ${style.badgeClass}`}
                    >
                      <IconComponent className="size-3.5 shrink-0" />
                      {awardName}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {/* Year badge */}
                      {typeof item.year === "number" && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          <Calendar className="size-3" />
                          {item.year}
                        </span>
                      )}

                      {/* Stage badge */}
                      {stageName && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/30 px-2 py-0.5 text-[11px] font-medium text-foreground">
                          {stageName}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Contest Name */}
                  <h3 className="text-base font-bold text-foreground leading-snug tracking-tight group-hover:text-primary transition-colors">
                    {contestName}
                  </h3>

                  {/* Discipline badge */}
                  {disciplineName && (
                    <div className="pt-0.5">
                      <Badge
                        variant="secondary"
                        className="rounded-md text-[11px] font-medium bg-muted/60 text-muted-foreground border-border/50"
                      >
                        <BookOpen className="size-3 mr-1" />
                        {disciplineName}
                      </Badge>
                    </div>
                  )}

                  {/* Student & Mentor details */}
                  <div className="pt-1.5 space-y-1.5 text-xs text-muted-foreground border-t border-border/50">
                    {item.student && (
                      <div className="flex items-start gap-2 text-foreground font-medium">
                        <GraduationCap className="size-4 shrink-0 text-primary mt-0.5" />
                        <span>
                          <span className="text-muted-foreground font-normal">Elev(i): </span>
                          {item.student}
                        </span>
                      </div>
                    )}

                    {item.mentor && (
                      <div className="flex items-start gap-2">
                        <UserCheck className="size-4 shrink-0 text-muted-foreground mt-0.5" />
                        <span>
                          <span className="text-muted-foreground font-normal">Profesor îndrumător: </span>
                          <span className="font-semibold text-foreground/90">{item.mentor}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Extra Details / Note */}
                  {item.details && item.details !== contestName && (
                    <p className="text-xs text-muted-foreground bg-muted/20 p-2.5 rounded-xl border border-border/40 leading-relaxed">
                      {item.details}
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
