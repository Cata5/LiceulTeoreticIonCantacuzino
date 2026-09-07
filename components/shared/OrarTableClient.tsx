"use client";

import { useMemo, useState, useEffect } from "react";
import {
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Users,
  CheckCircle2,
  ArrowLeft,
  ChevronRight,
  GraduationCap
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ClassItem, TimetableDay, TimetableRow } from "@/lib/types";

interface OrarTableClientProps {
  rows: TimetableRow[];
  classes: ClassItem[];
  schedulePdfUrl: string;
}

const DAY_ORDER: Record<TimetableDay, number> = {
  Luni: 1,
  Marti: 2,
  Miercuri: 3,
  Joi: 4,
  Vineri: 5,
};


const SUBJECT_NAME_BY_CODE: Record<string, string> = {
  RO: "Română",
  MAT: "Matematică",
  FIZ: "Fizică",
  CHI: "Chimie",
  BIO: "Biologie",
  IST: "Istorie",
  GEO: "Geografie",
  LOG: "Logică",
  PSI: "Psihologie",
  INF: "Informatică",
  TIC: "Informatică",
  FRA: "Franceză",
  GER: "Germană",
  ENG: "Engleză",
  LAT: "Latină",
  REL: "Religie",
  EDF: "Educație fizică",
  EDV: "Educație vizuală",
  EDM: "Educație muzicală",
  EDA: "Educație antreprenorială",
  EDU: "Educație",
};

function stripOptionalPrefix(subjectCode: string) {
  const normalized = subjectCode.toUpperCase();
  if (normalized.startsWith("OP") && normalized.length > 2) {
    return normalized.slice(2);
  }

  return normalized;
}

function getDisplaySubject(subject: string) {
  const cleaned = subject.trim();

  if (!cleaned) {
    return subject;
  }

  const compactCodeOnly = cleaned.toUpperCase().replace(/\s+/g, "");
  const codeOnlyPattern = /^(?:(?:OP)?[A-Z]{2,8})(?:[\/+,-](?:(?:OP)?[A-Z]{2,8}))*$/;

  if (codeOnlyPattern.test(compactCodeOnly)) {
    const rawCodes = compactCodeOnly.split(/[\/+,-]+/).filter(Boolean);
    const mapped = Array.from(
      new Set(
        rawCodes.map((code) => SUBJECT_NAME_BY_CODE[stripOptionalPrefix(code)] ?? stripOptionalPrefix(code))
      )
    );

    return mapped.join(" / ");
  }

  const normalizedSingle = stripOptionalPrefix(cleaned);
  return SUBJECT_NAME_BY_CODE[normalizedSingle] ?? cleaned;
}

function extractSubjectCodes(subject: string) {
  const normalized = subject.toUpperCase().replace(/\s+/g, "");
  const codeOnlyPattern = /^(?:(?:OP)?[A-Z]{2,8})(?:[\/+,-](?:(?:OP)?[A-Z]{2,8}))*$/;

  if (!codeOnlyPattern.test(normalized)) {
    return [];
  }

  return Array.from(
    new Set(
      normalized
        .split(/[\/+,-]+/)
        .filter(Boolean)
        .map((code) => stripOptionalPrefix(code))
    )
  );
}

function normalizeTeacherDisplayName(teacher: string) {
  const cleaned = teacher.trim();

  if (!cleaned) {
    return "";
  }

  return cleaned.replace(/^\s*(?:Prof\.?|Profesor)\s+/i, "").trim();
}

function getDisplayTeacher(row: TimetableRow, teacherFallbackBySubject: Map<string, string>) {
  const normalizedTeacher = normalizeTeacherDisplayName(row.teacher);

  if (normalizedTeacher && normalizedTeacher !== "Nespecificat") {
    return normalizedTeacher;
  }

  const inferred = Array.from(
    new Set(
      extractSubjectCodes(row.subject)
        .map((code) => teacherFallbackBySubject.get(code) ?? "")
        .filter(Boolean)
    )
  );

  if (inferred.length > 0) {
    return inferred.join(" / ");
  }

  return normalizedTeacher || row.teacher || "Nespecificat";
}

function normalizeForSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function intervalSortKey(interval: string) {
  const rangeMatch = interval.match(/(\d{1,2}):(\d{2})/);
  if (rangeMatch) {
    const hour = Number.parseInt(rangeMatch[1], 10);
    const minute = Number.parseInt(rangeMatch[2], 10);
    if (Number.isFinite(hour) && Number.isFinite(minute)) {
      return hour * 60 + minute;
    }
  }

  const oraMatch = interval.match(/\b(\d{1,2})\b/);
  if (oraMatch) {
    const period = Number.parseInt(oraMatch[1], 10);
    if (Number.isFinite(period)) {
      return period * 100;
    }
  }

  return Number.MAX_SAFE_INTEGER;
}

export default function OrarTableClient({ rows, classes, schedulePdfUrl }: OrarTableClientProps) {
  const [classQuery, setClassQuery] = useState("");
  const [teacherQuery, setTeacherQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("grid");
  const [activeMobileDay, setActiveMobileDay] = useState<TimetableDay>("Luni");

  // Set default day to today if it's a weekday
  useEffect(() => {
    const todayNum = new Date().getDay();
    const dayMap: Record<number, TimetableDay> = {
      1: "Luni", 2: "Marti", 3: "Miercuri", 4: "Joi", 5: "Vineri"
    };
    const todayDay = dayMap[todayNum];
    if (todayDay) {
      setTimeout(() => {
        setActiveMobileDay(todayDay);
      }, 0);
    }
  }, []);

  // LocalStorage persistence for the selected class
  useEffect(() => {
    const saved = localStorage.getItem("orar_selected_class");
    if (saved) {
      setTimeout(() => {
        setClassQuery((prev) => prev || saved);
      }, 0);
    }
  }, []);

  useEffect(() => {
    if (classQuery) {
      localStorage.setItem("orar_selected_class", classQuery);
    }
  }, [classQuery]);

  const teacherFallbackBySubject = useMemo(() => {
    const counts = new Map<string, Map<string, number>>();

    for (const row of rows) {
      const teacher = normalizeTeacherDisplayName(row.teacher);

      if (!teacher || teacher === "Nespecificat") {
        continue;
      }

      const codes = extractSubjectCodes(row.subject);

      for (const code of codes) {
        const subjectCounts = counts.get(code) ?? new Map<string, number>();
        subjectCounts.set(teacher, (subjectCounts.get(teacher) ?? 0) + 1);
        counts.set(code, subjectCounts);
      }
    }

    const fallback = new Map<string, string>();

    for (const [code, subjectCounts] of counts.entries()) {
      let selectedTeacher = "";
      let selectedCount = 0;

      for (const [teacher, count] of subjectCounts.entries()) {
        if (count > selectedCount) {
          selectedTeacher = teacher;
          selectedCount = count;
        }
      }

      if (selectedTeacher) {
        fallback.set(code, selectedTeacher);
      }
    }

    return fallback;
  }, [rows]);

  const classSuggestions = useMemo(() => {
    const known = new Set<string>();

    for (const item of classes) {
      known.add(item.name);
    }

    for (const item of rows) {
      known.add(item.className);
    }

    return Array.from(known).sort((a, b) => a.localeCompare(b, "ro"));
  }, [classes, rows]);

  const filteredRows = useMemo(() => {
    const classSearch = normalizeForSearch(classQuery);
    const teacherSearch = normalizeForSearch(teacherQuery);

    return rows
      .filter((row) => {
        const normalizedName = normalizeForSearch(row.className);
        if (classSearch.length > 0) {
          // Smart match: exact match OR starts with (handles IX vs X)
          // Also check if it matches after a space (e.g. searching "A" to find all A classes)
          const isClassMatch =
            normalizedName === classSearch ||
            normalizedName.startsWith(classSearch) ||
            normalizedName.endsWith(" " + classSearch) ||
            normalizedName.includes(" " + classSearch + " ");

          if (!isClassMatch) return false;
        }

        if (
          teacherSearch.length > 0 &&
          !normalizeForSearch(getDisplayTeacher(row, teacherFallbackBySubject)).includes(teacherSearch)
        ) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const classCompare = a.className.localeCompare(b.className, "ro");
        if (classCompare !== 0) {
          return classCompare;
        }

        const dayCompare = DAY_ORDER[a.day] - DAY_ORDER[b.day];
        if (dayCompare !== 0) {
          return dayCompare;
        }

        return intervalSortKey(a.interval) - intervalSortKey(b.interval);
      });
  }, [rows, classQuery, teacherQuery, teacherFallbackBySubject]);

  const gridData = useMemo(() => {
    const days: TimetableDay[] = ["Luni", "Marti", "Miercuri", "Joi", "Vineri"];
    const intervals: string[] = Array.from(new Set(filteredRows.map((r: TimetableRow) => r.interval))).sort(
      (a: string, b: string) => intervalSortKey(a) - intervalSortKey(b)
    );

    // interval -> day -> TimetableRow[]
    const grid = new Map<string, Map<TimetableDay, TimetableRow[]>>();

    for (const interval of intervals) {
      const dayMap = new Map<TimetableDay, TimetableRow[]>();
      for (const day of days) {
        const matches = filteredRows.filter((r: TimetableRow) => r.interval === interval && r.day === day);
        dayMap.set(day, matches);
      }
      grid.set(interval, dayMap);
    }

    const uniqueClasses = Array.from(new Set(filteredRows.map((r) => r.className)));
    const isSingleClass = uniqueClasses.length === 1;

    // Detailed grouping for the picker
    const groupedClasses: Record<string, string[]> = {
      "Clasele IX": [],
      "Clasele X": [],
      "Clasele XI": [],
      "Clasele XII": [],
    };

    classSuggestions.forEach((name) => {
      if (name.startsWith("IX")) groupedClasses["Clasele IX"].push(name);
      else if (name.startsWith("XII")) groupedClasses["Clasele XII"].push(name); // Order matters for XI vs XII
      else if (name.startsWith("XI")) groupedClasses["Clasele XI"].push(name);
      else if (name.startsWith("X")) groupedClasses["Clasele X"].push(name);
    });

    return {
      intervals,
      days,
      grid,
      uniqueClasses,
      isSingleClass,
      groupedClasses
    };
  }, [filteredRows, classSuggestions]);

  const hasSourcePdf = schedulePdfUrl.trim().length > 0 && schedulePdfUrl !== "#";

  return (
    <section className="space-y-4 rounded-xl border border-border bg-background/50 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {classQuery && viewMode === "grid" && gridData.isSingleClass && (
            <button
              onClick={() => setClassQuery("")}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted/50 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
              title="Înapoi la selecție"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              {classQuery && gridData.isSingleClass ? `Orar ${classQuery}` : "Orarul liceului"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {classQuery && gridData.isSingleClass
                ? "Programul cursurilor pe parcursul întregii săptămâni."
                : "Alege o clasă sau un profesor pentru a vedea orarul."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-muted/70 p-1 ring-1 ring-border/50 dark:bg-[#0f1717]/80">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition-all",
              viewMode === "grid"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutGrid className="h-4 w-4" />
            Săptămânal
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition-all",
              viewMode === "list"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <List className="h-4 w-4" />
            Listă
          </button>
        </div>

        {hasSourcePdf ? (
          <a
            href={schedulePdfUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-green-900 underline underline-offset-4 dark:text-green-500"
          >
            Deschide PDF sursă
          </a>
        ) : null}
      </div>

      <div className="flex flex-col gap-6 rounded-xl bg-muted/40 p-6 ring-1 ring-border/50 dark:bg-[#0f1717]/30 dark:ring-[#1a2d2d]/50">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Search className="h-4 w-4 text-primary" />
              Caută după clasă
            </label>
            <div className="relative group">
              <Input
                value={classQuery}
                list="orar-class-list"
                onChange={(event) => setClassQuery(event.target.value)}
                placeholder="Ex: IX A, X, XII B..."
                className="h-12 rounded-2xl pl-4 pr-10 transition-all focus:ring-primary/20 bg-background/80"
              />
              {classQuery && (
                <button
                  onClick={() => setClassQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {["IX", "X", "XI", "XII"].map((grade) => (
                <button
                  key={grade}
                  onClick={() => setClassQuery(grade)}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-medium transition-all ring-1 ring-border/50",
                    classQuery.startsWith(grade)
                      ? "bg-primary text-primary-foreground ring-primary shadow-sm"
                      : "bg-background/50 text-muted-foreground hover:bg-background hover:text-foreground hover:shadow-sm"
                  )}
                >
                  Clasele {grade}
                </button>
              ))}
            </div>
            <datalist id="orar-class-list">
              {classSuggestions.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Users className="h-4 w-4 text-primary" />
              Filtrează după profesor
            </label>
            <div className="relative group">
              <Input
                value={teacherQuery}
                onChange={(event) => setTeacherQuery(event.target.value)}
                placeholder="Ex: Popescu, Ionescu..."
                className="h-12 rounded-2xl pl-4 pr-10 transition-all focus:ring-primary/20 bg-background/80"
              />
              {teacherQuery && (
                <button
                  onClick={() => setTeacherQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground pt-1 px-1">
              Se caută automat în toată baza de date a orarului.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/50 pt-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-700" />
              <span>{filteredRows.length} rezultate găsite</span>
            </div>
            {classQuery || teacherQuery ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 rounded-xl text-xs hover:bg-destructive/10 hover:text-destructive"
                onClick={() => {
                  setClassQuery("");
                  setTeacherQuery("");
                }}
              >
                Șterge tot
              </Button>
            ) : null}
          </div>

          <div className="hidden sm:block">
            {classQuery && (
              <Badge variant="secondary" className="rounded-xl px-3 py-1 font-medium bg-primary/5 border-primary/20 text-primary">
                Filtru activ: {classQuery}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/50 p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <RotateCcw className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-foreground">Nu am găsit rezultate</h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-xs">
            Încearcă să ștergi filtrele sau să cauți altceva.
          </p>
          <Button
            variant="outline"
            className="mt-6 rounded-xl"
            onClick={() => {
              setClassQuery("");
              setTeacherQuery("");
            }}
          >
            Resetează tot
          </Button>
        </div>
      ) : viewMode === "grid" ? (
        !gridData.isSingleClass ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col items-center justify-center text-center space-y-2 py-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <GraduationCap className="h-7 w-7" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">Alege o clasă</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Selectează clasa ta pentru a vedea orarul săptămânal organizat pe ore și zile.
              </p>
            </div>

            <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(gridData.groupedClasses).map(([group, classNames]) => (
                <div
                  key={group}
                  className="rounded-xl border border-border/50 bg-background/40 p-5 ring-1 ring-border/5 shadow-sm  transition-all hover:bg-background/60 hover:shadow-md"
                >
                  <h4 className="flex items-center gap-2 text-sm font-bold text-primary mb-4">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {group}
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {classNames.map((name) => (
                      <button
                        key={name}
                        onClick={() => setClassQuery(name)}
                        className="group flex flex-col items-center justify-center rounded-xl border border-border/60 bg-background/50 px-2 py-3 text-xs font-semibold text-foreground transition-all hover:border-primary/50 hover:bg-primary/5 hover:text-primary hover:shadow-sm active:scale-95"
                      >
                        {name}
                        <ChevronRight className="mt-1 h-3 w-3 opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-0.5" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {teacherQuery && (
              <div className="rounded-xl border border-border/50 bg-muted/20 p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Se afișează rezultatele filtrate pentru profesorul <span className="font-bold text-foreground">{teacherQuery}</span>.
                </p>
                <div className="mt-4 flex justify-center gap-2 flex-wrap">
                  {gridData.uniqueClasses.map(c => (
                    <button
                      key={c}
                      onClick={() => setClassQuery(c)}
                      className="rounded-xl px-4 py-2 text-sm font-medium bg-background border border-border shadow-sm hover:border-primary/50 hover:text-primary transition-all"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 animate-in zoom-in-95 duration-300">
            {/* Mobile Day Selector Tabs */}
            <div className="flex md:hidden items-center gap-1.5 rounded-2xl bg-muted/40 p-1.5 ring-1 ring-border/50">
              {gridData.days.map((day) => (
                <button
                  key={day}
                  onClick={() => setActiveMobileDay(day)}
                  className={cn(
                    "flex-1 rounded-xl py-2.5 text-xs font-bold transition-all",
                    activeMobileDay === day
                      ? "bg-background text-primary shadow-sm ring-1 ring-border/50"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-background/30 shadow-sm">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead className="bg-muted/70  dark:bg-[#0f1717]">
                  <tr>
                    <th className="sticky left-0 z-30 w-[75px] min-w-[75px] max-w-[75px] border-b border-r border-border bg-muted/70 px-3 py-4 font-bold text-foreground text-[11px] uppercase tracking-wider md:w-[100px] md:min-w-[100px] md:max-w-[100px] md:text-sm text-center dark:border-[#1a2d2d] dark:bg-[#0f1717]">
                      Ora
                    </th>
                    {gridData.days.map((day) => (
                      <th
                        key={day}
                        className={cn(
                          "border-b border-border bg-muted/70 px-4 py-4 text-center font-bold text-foreground transition-all shadow-[inset_0_-1px_0_rgba(26,45,45,0.25)] dark:border-[#1a2d2d] dark:bg-[#0f1717]/60 dark:shadow-[inset_0_-1px_0_rgba(26,45,45,1)]",
                          activeMobileDay === day ? "table-cell" : "hidden md:table-cell"
                        )}
                      >
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gridData.intervals.map((interval) => (
                    <tr key={interval} className="group hover:bg-white/[0.02]">
                      <td className="sticky left-0 z-20 w-[75px] min-w-[75px] max-w-[75px] border-r border-border bg-muted/70 px-3 py-4 transition-colors group-hover:bg-muted dark:border-[#1a2d2d]/50 dark:bg-[#0f1717] dark:group-hover:bg-[#1a2d2d]/20 md:w-[100px] md:min-w-[100px] md:max-w-[100px]">
                        <div className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-primary/90 md:text-[13px] text-center">
                          {interval.split("-").map((part, i) => (
                            <span key={i} className="whitespace-nowrap">
                              {part.trim()}{i === 0 && " -"}
                            </span>
                          ))}
                        </div>
                      </td>
                      {gridData.days.map((day) => {
                        const cellRows = gridData.grid.get(interval)?.get(day) || [];
                        return (
                          <td
                            key={`${interval}-${day}`}
                            className={cn(
                              "max-w-[140px] md:min-w-[160px] border-b border-border p-2 align-top transition-all",
                              activeMobileDay === day ? "table-cell" : "hidden md:table-cell"
                            )}
                          >
                            {cellRows.map((row) => (
                              <div
                                key={row.id}
                                className="flex h-full flex-col gap-2 rounded-2xl bg-muted/80 p-4 shadow-sm ring-1 ring-border/40  transition-all hover:ring-primary/50 hover:bg-background/80 dark:bg-[#1a2d2d]/20 dark:shadow-none"
                              >
                                <span className="text-[15px] font-extrabold leading-tight text-foreground sm:text-base">
                                  {getDisplaySubject(row.subject)}
                                </span>
                                <div className="flex flex-col gap-0.5 text-xs leading-tight text-muted-foreground/80">
                                  <span className="truncate font-medium" title={row.teacher}>
                                    {getDisplayTeacher(row, teacherFallbackBySubject)}
                                  </span>
                                  {row.room && (
                                    <span className="font-bold text-primary/80">{row.room}</span>
                                  )}
                                  {viewMode === "grid" &&
                                    classQuery === "" &&
                                    row.className !== classQuery && (
                                      <span className="mt-1 font-bold text-foreground/80">
                                        {row.className}
                                      </span>
                                    )}
                                </div>
                              </div>
                            ))}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="min-w-full text-left text-sm text-foreground">
            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Clasă</th>
                <th className="px-4 py-3">Zi</th>
                <th className="px-4 py-3">Interval</th>
                <th className="px-4 py-3">Disciplină</th>
                <th className="px-4 py-3">Profesor</th>
                <th className="px-4 py-3">Sală</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3 font-medium text-foreground">{row.className}</td>
                  <td className="px-4 py-3">{row.day}</td>
                  <td className="px-4 py-3">{row.interval}</td>
                  <td className="px-4 py-3 font-semibold">
                    {getDisplaySubject(row.subject)}
                  </td>
                  <td className="px-4 py-3">
                    {getDisplayTeacher(row, teacherFallbackBySubject)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-lg bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      {row.room || "-"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

