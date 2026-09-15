"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronDown } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { ResultEntry } from "@/lib/types";
interface AdmitereSpecializariProps {
  initialData: ResultEntry[];
  specializari?: string[];
}

type SortField = "specializare" | "medie" | "admiteri";
type SortDirection = "asc" | "desc";

interface SpecRow {
  specializare: string;
  ultimaMedie: number | null;
  medieMedie: number | null;
  admiteri: number;
}

function formatNumber(value: number) {
  return value.toFixed(2).replace(".", ",");
}

/** Accepts "7,90" / "7.90" / 7.9 */
function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  const parsed = parseFloat(String(value ?? "").replace(",", "."));
  return Number.isNaN(parsed) ? NaN : parsed;
}

const FALLBACK_YEAR = new Date().getFullYear();

/** Entries without a valid year are grouped under the current year. */
function getYear(item: ResultEntry): number {
  const y = Number(item.year);
  return Number.isNaN(y) || y <= 0 ? FALLBACK_YEAR : y;
}

function aggregate(entries: ResultEntry[]) {
  const medii = entries
    .map((item) => toNumber(item.medie))
    .filter((n) => !Number.isNaN(n) && n > 0);

  // Suma admisiilor declarate explicit (istoric agregat)
  const declared = entries.map((item) => item.admittedCount).filter((n): n is number => typeof n === "number" && n > 0);
  const admittedCount = declared.length > 0 ? declared.reduce((s, n) => s + n, 0) : null;

  if (!medii.length) return admittedCount !== null ? { count: admittedCount, min: null, avg: null, admittedCount } : null;

  const sum = medii.reduce((s, n) => s + n, 0);
  return {
    count: admittedCount ?? medii.length,
    min: Math.min(...medii),
    avg: sum / medii.length,
    admittedCount,
  };
}

export default function AdmitereSpecializari({
  initialData = [],
  specializari: passedSpecializari,
}: AdmitereSpecializariProps) {
  const years = useMemo(() => {
    const set = new Set<number>();
    initialData.forEach((item) => set.add(getYear(item)));
    return [...set].sort((a, b) => b - a);
  }, [initialData]);

  const [selectedYear, setSelectedYear] = useState<number | null>(years[0] ?? null);
  const [sortField, setSortField] = useState<SortField>("medie");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const activeYear =
    selectedYear !== null && years.includes(selectedYear) ? selectedYear : years[0] ?? null;

  const specializariList = useMemo(() => {
    if (passedSpecializari && passedSpecializari.length > 0) return passedSpecializari;
    return [
      "Matematică-Informatică",
      "Științe ale Naturii",
      "Filologie",
      "Științe Sociale",
    ];
  }, [passedSpecializari]);

  const rows = useMemo<SpecRow[]>(() => {
    const dataForYear = initialData.filter((item) =>
      activeYear ? getYear(item) === activeYear : true
    );

    const bySpec = new Map<string, ResultEntry[]>();
    specializariList.forEach((spec) => bySpec.set(spec, []));

    dataForYear.forEach((item) => {
      const spec = (item.specializare || "Nespecificat").trim();
      if (!bySpec.has(spec)) bySpec.set(spec, []);
      bySpec.get(spec)!.push(item);
    });

    return [...bySpec.entries()]
      .map(([spec, entries]) => {
        const agg = aggregate(entries);
        return {
          specializare: spec,
          ultimaMedie: agg ? agg.min : null,
          medieMedie: agg ? agg.avg : null,
          admiteri: agg ? agg.count : 0,
        };
      })
      .filter((row) => row.admiteri > 0 || specializariList.includes(row.specializare));
  }, [initialData, activeYear, specializariList]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "specializare" ? "asc" : "desc");
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="size-3 text-muted-foreground/60" />;
    return sortDirection === "asc" ? (
      <ArrowUp className="size-3 text-primary" />
    ) : (
      <ArrowDown className="size-3 text-primary" />
    );
  };

  const sortedRows = useMemo(() => {
    const arr = [...rows];
    arr.sort((a, b) => {
      let cmp = 0;
      if (sortField === "specializare") {
        cmp = a.specializare.localeCompare(b.specializare, "ro");
      } else if (sortField === "medie") {
        cmp = (a.ultimaMedie ?? -1) - (b.ultimaMedie ?? -1);
      } else {
        cmp = a.admiteri - b.admiteri;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [rows, sortField, sortDirection]);

  if (!initialData.length || years.length === 0) {
    return (
      <Card className="rounded-2xl border border-border bg-card p-10 text-center shadow-xs">
        <p className="text-sm font-semibold text-foreground">Nu există rezultate publicate încă.</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Mediile de admitere per specializare vor apărea aici după publicare.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-10">
      {/* ===== Header + year selector ===== */}
      <div className="flex flex-col items-center gap-5">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Admitere specializări
        </h2>
        <div className="relative">
          <select
            value={activeYear ?? ""}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="appearance-none rounded-full border border-border bg-card py-2.5 pl-5 pr-12 text-center text-sm font-semibold text-foreground shadow-xs outline-none transition-colors hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
            aria-label="Selectează anul"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      {/* ===== Per-specializare table ===== */}
      <Card className="rounded-2xl border border-border bg-card p-0 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/80 bg-muted/30">
                <th
                  onClick={() => handleSort("specializare")}
                  className="cursor-pointer select-none px-6 py-4 text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:text-primary"
                >
                  <div className="flex items-center gap-1.5">
                    Specializare {renderSortIcon("specializare")}
                  </div>
                </th>
                <th
                  onClick={() => handleSort("medie")}
                  title="Ultima medie de intrare (media ultimului elev admis)"
                  className={`cursor-pointer select-none px-6 py-4 text-center text-xs font-bold uppercase tracking-wider transition-colors ${
                    sortField === "medie" ? "text-primary" : "text-foreground hover:text-primary"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    Ultima medie {renderSortIcon("medie")}
                  </div>
                </th>
                <th
                  onClick={() => handleSort("admiteri")}
                  className={`cursor-pointer select-none px-6 py-4 text-right text-xs font-bold uppercase tracking-wider transition-colors ${
                    sortField === "admiteri" ? "text-primary" : "text-foreground hover:text-primary"
                  }`}
                >
                  <div className="flex items-center justify-end gap-1.5">
                    Elevi admiși {renderSortIcon("admiteri")}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {sortedRows.length > 0 ? (
                sortedRows.map((row) => (
                  <tr key={row.specializare} className="transition-colors hover:bg-muted/30">
                    <td className="px-6 py-4 font-medium text-foreground">{row.specializare}</td>
                    <td className="px-6 py-4 text-center font-mono text-sm font-bold tabular-nums text-foreground">
                      {row.ultimaMedie !== null ? formatNumber(row.ultimaMedie) : "—"}
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-sm tabular-nums text-foreground">
                      {row.admiteri}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-sm text-muted-foreground">
                    Nu există rezultate pentru anul selectat.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

    </div>
  );
}
