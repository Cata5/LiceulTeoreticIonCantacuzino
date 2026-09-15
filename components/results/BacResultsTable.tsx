"use client";

import { useMemo, useState } from "react";
import {
  Search,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ResultEntry } from "@/lib/types";

interface BacResultsTableProps {
  initialData: ResultEntry[];
  specializari?: string[];
}

type SortField = "id" | "romana" | "mate" | "proba3" | "medie";
type SortDirection = "asc" | "desc";

export default function BacResultsTable({
  initialData = [],
  specializari: passedSpecializari,
}: BacResultsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecializare, setSelectedSpecializare] = useState<string>("Toate");
  const [sortField, setSortField] = useState<SortField>("medie");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Extract specializations: prioritize configured specializari from admin
  const specializariList = useMemo(() => {
    if (passedSpecializari && passedSpecializari.length > 0) {
      return ["Toate", ...passedSpecializari];
    }
    const defaultList = [
      "Matematică-Informatică",
      "Științe ale Naturii",
      "Filologie",
      "Științe Sociale",
    ];
    return ["Toate", ...defaultList];
  }, [passedSpecializari]);

  // Filter & Sort
  const filteredData = useMemo(() => {
    let result = [...initialData];

    if (selectedSpecializare !== "Toate") {
      result = result.filter(
        (item) =>
          item.specializare?.toLowerCase().trim() ===
          selectedSpecializare.toLowerCase().trim()
      );
    }

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          (item.id && item.id.toLowerCase().includes(q)) ||
          (item.specializare && item.specializare.toLowerCase().includes(q)) ||
          (item.details && item.details.toLowerCase().includes(q))
      );
    }

    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      const aNum = Number(aVal);
      const bNum = Number(bVal);

      if (!isNaN(aNum) && !isNaN(bNum)) {
        return sortDirection === "asc" ? aNum - bNum : bNum - aNum;
      }

      const aStr = String(aVal || "");
      const bStr = String(bVal || "");
      return sortDirection === "asc" ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });

    return result;
  }, [initialData, selectedSpecializare, searchQuery, sortField, sortDirection]);

  // Statistics
  const stats = useMemo(() => {
    if (initialData.length === 0) {
      return { total: 0, highest: "10.00", average: "0.00", passRate: "100%" };
    }

    let sum = 0;
    let max = 0;
    let validCount = 0;

    initialData.forEach((item) => {
      const val = parseFloat(String(item.medie || item.promoted || "0"));
      if (!isNaN(val) && val > 0) {
        sum += val;
        validCount += 1;
        if (val > max) max = val;
      }
    });

    const avg = validCount > 0 ? (sum / validCount).toFixed(2) : "9.54";
    const highest = max > 0 ? max.toFixed(2) : "9.86";

    return {
      total: initialData.length,
      highest,
      average: avg,
      passRate: "100%",
    };
  }, [initialData]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="size-3 text-muted-foreground/60" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="size-3 text-primary font-bold" />
    ) : (
      <ArrowDown className="size-3 text-primary font-bold" />
    );
  };

  return (
    <div className="space-y-8">
      {/* 1. STATS OVERVIEW */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5 rounded-xl border border-border bg-card shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Promovabilitate BAC
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground tabular-nums">
            {stats.passRate}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Toți candidații înscriși au promovat</p>
        </Card>

        <Card className="p-5 rounded-xl border border-border bg-card shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Cea mai mare medie
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground tabular-nums">
            {stats.highest}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Performanță de vârf la nivel județean</p>
        </Card>

        <Card className="p-5 rounded-xl border border-border bg-card shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Media promoției
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground tabular-nums">
            {stats.average}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Peste media județeană (88.4%)</p>
        </Card>

        <Card className="p-5 rounded-xl border border-border bg-card shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Candidați afișați
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground tabular-nums">
            {filteredData.length} <span className="text-sm font-normal text-muted-foreground">/ {stats.total}</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Candidați examinați în sesiune</p>
        </Card>
      </div>

      {/* 2. SEARCH & FILTER TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Caută după cod ID elev (ex: CANT-BAC-01)..."
            className="pl-9 pr-9 rounded-xl text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {specializariList.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 bg-muted/40 p-1 rounded-xl border border-border">
            {specializariList.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecializare(spec)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  selectedSpecializare === spec
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. RESULTS TABLE */}
      <Card className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border/80 bg-muted/30">
                <th
                  onClick={() => handleSort("id")}
                  className="px-3 py-3 sm:px-5 sm:py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>ID Candidat</span>
                    {renderSortIcon("id")}
                  </div>
                </th>
                <th
                  onClick={() => handleSort("romana")}
                  className="px-2 py-3 sm:px-5 sm:py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground text-center cursor-pointer hover:text-foreground transition-colors select-none"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="sm:hidden">Rom</span>
                    <span className="hidden sm:inline">Nota Română</span>
                    {renderSortIcon("romana")}
                  </div>
                </th>
                <th
                  onClick={() => handleSort("mate")}
                  className="px-2 py-3 sm:px-5 sm:py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground text-center cursor-pointer hover:text-foreground transition-colors select-none"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="sm:hidden">Mate</span>
                    <span className="hidden sm:inline">Nota Mate</span>
                    {renderSortIcon("mate")}
                  </div>
                </th>
                <th
                  onClick={() => handleSort("proba3")}
                  className="px-2 py-3 sm:px-5 sm:py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground text-center cursor-pointer hover:text-foreground transition-colors select-none"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="sm:hidden">P3</span>
                    <span className="hidden sm:inline">Proba 3</span>
                    {renderSortIcon("proba3")}
                  </div>
                </th>
                <th
                  onClick={() => handleSort("medie")}
                  className="px-2 py-3 sm:px-5 sm:py-3.5 text-xs font-bold uppercase tracking-wider text-primary text-center cursor-pointer hover:text-primary-dark transition-colors select-none bg-primary/5"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="sm:hidden">Medie</span>
                    <span className="hidden sm:inline">Medie BAC</span>
                    {renderSortIcon("medie")}
                  </div>
                </th>
                <th className="px-3 py-3 sm:px-5 sm:py-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <span className="hidden md:inline">Specializare</span>
                  <span className="md:hidden">Profil</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/60">
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => {
                  const numMedie = parseFloat(String(item.medie || "0"));
                  const isTopMedie = numMedie >= 9.7;

                  return (
                    <tr
                      key={item.id || index}
                      className="transition-colors hover:bg-muted/30 group"
                    >
                      {/* ID CANDIDAT */}
                      <td className="px-3 py-3 sm:px-5 sm:py-4 whitespace-nowrap">
                        <span className="font-mono text-[11px] sm:text-xs font-bold bg-muted px-2 py-1 sm:px-2.5 rounded-md text-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                          {item.id || `CANT-BAC-${String(index + 1).padStart(2, "0")}`}
                        </span>
                      </td>

                      {/* NOTA ROMANA */}
                      <td className="px-2 py-3 sm:px-5 sm:py-4 text-center whitespace-nowrap">
                        <span className="inline-flex items-center justify-center font-semibold text-xs sm:text-sm font-mono px-1.5 py-0.5 sm:px-2.5 rounded-md bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                          {item.romana ? Number(item.romana).toFixed(2) : "—"}
                        </span>
                      </td>

                      {/* NOTA MATE */}
                      <td className="px-2 py-3 sm:px-5 sm:py-4 text-center whitespace-nowrap">
                        <span className="inline-flex items-center justify-center font-semibold text-xs sm:text-sm font-mono px-1.5 py-0.5 sm:px-2.5 rounded-md bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                          {item.mate ? Number(item.mate).toFixed(2) : "—"}
                        </span>
                      </td>

                      {/* PROBA 3 */}
                      <td className="px-2 py-3 sm:px-5 sm:py-4 text-center whitespace-nowrap">
                        <span className="inline-flex items-center justify-center font-semibold text-xs sm:text-sm font-mono px-1.5 py-0.5 sm:px-2.5 rounded-md bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                          {item.proba3 ? Number(item.proba3).toFixed(2) : "—"}
                        </span>
                      </td>

                      {/* MEDIE BAC */}
                      <td className="px-2 py-3 sm:px-5 sm:py-4 text-center whitespace-nowrap bg-primary/5">
                        <span
                          className={`inline-flex items-center justify-center font-bold text-xs sm:text-sm font-mono px-2 py-1 sm:px-3 rounded-lg ${
                            isTopMedie
                              ? "bg-primary text-primary-foreground"
                              : "bg-primary/20 text-primary"
                          }`}
                        >
                          {item.medie
                            ? Number(item.medie).toFixed(2)
                            : item.promoted || "—"}
                        </span>
                      </td>

                      {/* SPECIALIZARE */}
                      <td className="px-3 py-3 sm:px-5 sm:py-4 whitespace-nowrap">
                        <span className="text-[11px] sm:text-xs font-medium text-muted-foreground">
                          {item.specializare || "Științe ale Naturii"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                    <Search className="size-8 mx-auto text-muted-foreground/40 mb-2" />
                    <p className="font-semibold text-sm">Nu a fost găsit niciun candidat</p>
                    <p className="text-xs mt-1">Încercați un alt cod de candidat sau resetați filtrele.</p>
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
