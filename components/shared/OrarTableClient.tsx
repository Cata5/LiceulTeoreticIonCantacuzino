"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ClassItem, TimetableDay, TimetableRow } from "@/lib/types";

interface OrarTableClientProps {
  rows: TimetableRow[];
  classes: ClassItem[];
  schedulePdfUrl: string;
}

const DAY_OPTIONS: Array<{ value: TimetableDay; label: string }> = [
  { value: "Luni", label: "Luni" },
  { value: "Marti", label: "Marti" },
  { value: "Miercuri", label: "Miercuri" },
  { value: "Joi", label: "Joi" },
  { value: "Vineri", label: "Vineri" },
];

const DAY_ORDER: Record<TimetableDay, number> = {
  Luni: 1,
  Marti: 2,
  Miercuri: 3,
  Joi: 4,
  Vineri: 5,
};

function getDefaultDayFilter() {
  const weekday = new Date().getDay();

  switch (weekday) {
    case 1:
      return "Luni";
    case 2:
      return "Marti";
    case 3:
      return "Miercuri";
    case 4:
      return "Joi";
    case 5:
      return "Vineri";
    default:
      return "all";
  }
}

const SUBJECT_NAME_BY_CODE: Record<string, string> = {
  RO: "Romana",
  MAT: "Matematica",
  FIZ: "Fizica",
  CHI: "Chimie",
  BIO: "Biologie",
  IST: "Istorie",
  GEO: "Geografie",
  LOG: "Logica",
  PSI: "Psihologie",
  INF: "Informatica",
  TIC: "Informatica",
  FRA: "Franceza",
  GER: "Germana",
  ENG: "Engleza",
  LAT: "Latina",
  REL: "Religie",
  EDF: "Educatie fizica",
  EDV: "Educatie fizica",
  EDM: "Educatie muzicala",
  EDA: "Educatie antreprenoriala",
  EDU: "Educatie",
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
  const [classQuery, setClassQuery] = useState("IX A");
  const [teacherQuery, setTeacherQuery] = useState("");
  const [dayFilter, setDayFilter] = useState<string>(getDefaultDayFilter());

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
        if (dayFilter !== "all" && row.day !== dayFilter) {
          return false;
        }

        if (classSearch.length > 0 && !normalizeForSearch(row.className).includes(classSearch)) {
          return false;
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
  }, [rows, classQuery, teacherQuery, dayFilter, teacherFallbackBySubject]);

  const hasSourcePdf = schedulePdfUrl.trim().length > 0 && schedulePdfUrl !== "#";

  return (
    <section className="space-y-4 rounded-3xl border border-border bg-background/50 p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Orar Detaliat</h2>
          <p className="text-sm text-muted-foreground">
            Cauta rapid dupa clasa, profesor si zi. Rezultate afisate: {filteredRows.length}
          </p>
        </div>
        {hasSourcePdf ? (
          <a
            href={schedulePdfUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-300"
          >
            Deschide PDF sursa
          </a>
        ) : null}
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-muted-foreground">Clasa</span>
          <Input
            value={classQuery}
            list="orar-class-list"
            onChange={(event) => setClassQuery(event.target.value)}
            placeholder="Ex: IX A"
          />
          <datalist id="orar-class-list">
            {classSuggestions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-muted-foreground">Profesor</span>
          <Input
            value={teacherQuery}
            onChange={(event) => setTeacherQuery(event.target.value)}
            placeholder="Ex: Popescu"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-muted-foreground">Zi</span>
          <select
            value={dayFilter}
            onChange={(event) => setDayFilter(event.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            <option value="all">Toate zilele</option>
            {DAY_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-end">
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              setClassQuery("");
              setTeacherQuery("");
              setDayFilter("all");
            }}
          >
            Reseteaza filtrele
          </Button>
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
          Nu exista rezultate pentru filtrele selectate.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Clasa</th>
                <th className="px-3 py-2">Zi</th>
                <th className="px-3 py-2">Interval</th>
                <th className="px-3 py-2">Disciplina</th>
                <th className="px-3 py-2">Profesor</th>
                <th className="px-3 py-2">Sala</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id} className="border-t border-border/70">
                  <td className="px-3 py-2 font-medium">{row.className}</td>
                  <td className="px-3 py-2">{row.day}</td>
                  <td className="px-3 py-2">{row.interval}</td>
                  <td className="px-3 py-2">{getDisplaySubject(row.subject)}</td>
                  <td className="px-3 py-2">{getDisplayTeacher(row, teacherFallbackBySubject)}</td>
                  <td className="px-3 py-2">{row.room || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
