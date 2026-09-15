"use client";

import { useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  ClipboardCheck,
  Copy,
  ExternalLink,
  GraduationCap,
  History,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Trophy,
  UserCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ResultEntry, CustomResultSection } from "@/lib/types";
import type { JsonValue, PathSegment } from "@/lib/admin-editor";
import { isJsonObject } from "@/lib/admin-editor";

interface ResultsSectionEditorProps {
  data: JsonValue | undefined;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
}

type TabKey = "bac" | "admitere" | "istoric" | "sectiuni-noi" | "simulari" | "specializari" | "contest";

export function ResultsSectionEditor({
  data,
  onValueChange,
}: ResultsSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("bac");
  const [newSpecName, setNewSpecName] = useState("");
  const [contestSearchQuery, setContestSearchQuery] = useState("");
  const [contestYearFilter, setContestYearFilter] = useState("all");

  const rootObj = useMemo(() => (isJsonObject(data) ? data : {}), [data]);

  const bacResults = useMemo<ResultEntry[]>(() => {
    return Array.isArray(rootObj.bacResults)
      ? (rootObj.bacResults as unknown as ResultEntry[])
      : [];
  }, [rootObj]);

  const admitereResults = useMemo<ResultEntry[]>(() => {
    return Array.isArray(rootObj.admitereResults)
      ? (rootObj.admitereResults as unknown as ResultEntry[])
      : [];
  }, [rootObj]);

  /** Rânduri admitere fără număr de admiși (elevi individuali, cu note) */
  const admIndividual = useMemo(
    () =>
      admitereResults
        .map((row, idx) => ({ row, idx }))
        .filter(({ row }) => row.admittedCount === undefined),
    [admitereResults]
  );

  /** Rânduri istoric agregat (an + specializare + ultimă medie + elevi admiși) */
  const admIstoric = useMemo(
    () =>
      admitereResults
        .map((row, idx) => ({ row, idx }))
        .filter(({ row }) => row.admittedCount !== undefined),
    [admitereResults]
  );

  const contestResults = useMemo<ResultEntry[]>(() => {
    return Array.isArray(rootObj.contestResults)
      ? (rootObj.contestResults as unknown as ResultEntry[])
      : [];
  }, [rootObj]);

  const specializari = useMemo<string[]>(() => {
    if (Array.isArray(rootObj.specializari) && rootObj.specializari.length > 0) {
      return rootObj.specializari as unknown as string[];
    }
    return [
      "Matematică-Informatică",
      "Științe ale Naturii",
      "Filologie",
      "Științe Sociale",
    ];
  }, [rootObj]);

  const customSections = useMemo<CustomResultSection[]>(() => {
    return Array.isArray(rootObj.customSections)
      ? (rootObj.customSections as unknown as CustomResultSection[])
      : [];
  }, [rootObj]);

  const [selectedSectionId, setSelectedSectionId] = useState<string>(() => {
    return customSections[0]?.id || "";
  });
  const [isCreatingSection, setIsCreatingSection] = useState(false);
  const [newSecTitle, setNewSecTitle] = useState("");
  const [newSecSlug, setNewSecSlug] = useState("");
  const [newSecDesc, setNewSecDesc] = useState("");
  const [newSecType, setNewSecType] = useState<"bac" | "admitere">("bac");
  const [newSecYear, setNewSecYear] = useState(2025);
  const [newIstoricYear, setNewIstoricYear] = useState<number>(new Date().getFullYear() - 1);
  const [collapsedYears, setCollapsedYears] = useState<Set<number>>(new Set());

  const activeSection = useMemo(() => {
    return (
      customSections.find((s) => s.id === selectedSectionId) ||
      customSections[0] ||
      null
    );
  }, [customSections, selectedSectionId]);

  const updateGroup = (
    group: "bacResults" | "admitereResults" | "contestResults",
    list: ResultEntry[]
  ) => {
    onValueChange([group], list as unknown as JsonValue);
  };

  const updateSpecializari = (list: string[]) => {
    onValueChange(["specializari"], list as unknown as JsonValue);
  };

  const updateCustomSections = (list: CustomResultSection[]) => {
    onValueChange(["customSections"], list as unknown as JsonValue);
  };

  // Specializari Handlers
  const addSpecializare = () => {
    const trimmed = newSpecName.trim();
    if (!trimmed) return;
    if (specializari.includes(trimmed)) return;
    updateSpecializari([...specializari, trimmed]);
    setNewSpecName("");
  };

  const updateSpecializareItem = (idx: number, newName: string) => {
    const next = [...specializari];
    const oldName = next[idx];
    next[idx] = newName;
    updateSpecializari(next);

    if (oldName && oldName !== newName) {
      const updatedBac = bacResults.map((st) =>
        st.specializare === oldName ? { ...st, specializare: newName } : st
      );
      updateGroup("bacResults", updatedBac);

      const updatedAdm = admitereResults.map((st) =>
        st.specializare === oldName ? { ...st, specializare: newName } : st
      );
      updateGroup("admitereResults", updatedAdm);
    }
  };

  const deleteSpecializareItem = (idx: number) => {
    const next = specializari.filter((_, i) => i !== idx);
    updateSpecializari(next);
  };

  // BAC Handlers
  const addBacRow = () => {
    const next: ResultEntry = {
      id: `CANT-BAC-${String(bacResults.length + 1).padStart(2, "0")}`,
      romana: "9.00",
      mate: "9.00",
      proba3: "9.00",
      medie: "9.00",
      specializare: specializari[0] || "Matematică-Informatică",
      details: "Reușit",
      year: 2025,
    };
    updateGroup("bacResults", [...bacResults, next]);
  };

  const updateBacRow = (idx: number, patch: Partial<ResultEntry>) => {
    const next = [...bacResults];
    const current = { ...next[idx], ...patch };
    if (patch.romana !== undefined || patch.mate !== undefined || patch.proba3 !== undefined) {
      const r = parseFloat(String(current.romana || "0"));
      const m = parseFloat(String(current.mate || "0"));
      const p = parseFloat(String(current.proba3 || "0"));
      if (!isNaN(r) && !isNaN(m) && !isNaN(p) && r > 0 && m > 0 && p > 0) {
        current.medie = ((r + m + p) / 3).toFixed(2);
      }
    }
    next[idx] = current;
    updateGroup("bacResults", next);
  };

  const deleteBacRow = (idx: number) => {
    updateGroup("bacResults", bacResults.filter((_, i) => i !== idx));
  };

  // Admitere Handlers
  const addAdmitereRow = () => {
    const next: ResultEntry = {
      id: `CANT-ADM-${String(admitereResults.length + 1).padStart(2, "0")}`,
      romana: "9.00",
      mate: "9.00",
      medie: "9.00",
      specializare: specializari[0] || "Matematică-Informatică",
      details: "Admis",
      year: new Date().getFullYear(),
    };
    updateGroup("admitereResults", [...admitereResults, next]);
  };

  const updateAdmitereRow = (idx: number, patch: Partial<ResultEntry>) => {
    const next = [...admitereResults];
    const current = { ...next[idx], ...patch };
    if (patch.romana !== undefined || patch.mate !== undefined) {
      const r = parseFloat(String(current.romana || "0"));
      const m = parseFloat(String(current.mate || "0"));
      if (!isNaN(r) && !isNaN(m) && r > 0 && m > 0) {
        current.medie = ((r + m) / 2).toFixed(2);
      }
    }
    next[idx] = current;
    updateGroup("admitereResults", next);
  };

  const deleteAdmitereRow = (idx: number) => {
    updateGroup("admitereResults", admitereResults.filter((_, i) => i !== idx));
  };

  // Istoric medii (rânduri agregate pe an/specializare)
  const istoricByYear = useMemo(() => {
    const map = new Map<number, { row: ResultEntry; idx: number }[]>();
    admIstoric.forEach(({ row, idx }) => {
      const y = Number(row.year) || new Date().getFullYear();
      if (!map.has(y)) map.set(y, []);
      map.get(y)!.push({ row, idx });
    });
    return [...map.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, rows]) => ({
        year,
        rows: rows.sort(
          (a, b) =>
            specializari.indexOf(a.row.specializare || "") -
            specializari.indexOf(b.row.specializare || "")
        ),
      }));
  }, [admIstoric, specializari]);

  const makeIstoricRow = (year: number, spec: string): ResultEntry => ({
    id: `IST-ADM-${year}-${spec.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    medie: "",
    specializare: spec,
    details: "Admis",
    year,
    admittedCount: 0,
  });

  /** Adaugă un an complet: câte un rând pentru fiecare profil existent */
  const addIstoricYear = () => {
    const year = Number(newIstoricYear);
    if (Number.isNaN(year) || year < 1900 || year > 2100) return;

    const exists = (spec: string) =>
      admitereResults.some(
        (r) => r.admittedCount !== undefined && Number(r.year) === year && r.specializare === spec
      );

    const newRows = specializari
      .filter((spec) => !exists(spec))
      .map((spec) => makeIstoricRow(year, spec));

    if (!newRows.length) return;
    updateGroup("admitereResults", [...admitereResults, ...newRows]);
  };

  /** Completează în anul dat profilurile care nu au încă rând */
  const addMissingIstoricForYear = (year: number) => {
    const exists = (spec: string) =>
      admitereResults.some(
        (r) => r.admittedCount !== undefined && Number(r.year) === year && r.specializare === spec
      );

    const newRows = specializari
      .filter((spec) => !exists(spec))
      .map((spec) => makeIstoricRow(year, spec));

    if (!newRows.length) return;
    updateGroup("admitereResults", [...admitereResults, ...newRows]);
  };

  const deleteIstoricYear = (year: number) => {
    updateGroup(
      "admitereResults",
      admitereResults.filter(
        (r) => !(r.admittedCount !== undefined && Number(r.year) === year)
      )
    );
  };

  const toggleIstoricYear = (year: number) => {
    setCollapsedYears((prev) => {
      const next = new Set(prev);
      if (next.has(year)) {
        next.delete(year);
      } else {
        next.add(year);
      }
      return next;
    });
  };

  const updateIstoricRow = (idx: number, patch: Partial<ResultEntry>) => {
    const next = [...admitereResults];
    next[idx] = { ...next[idx], ...patch };
    updateGroup("admitereResults", next);
  };

  const deleteIstoricRow = (idx: number) => {
    updateGroup("admitereResults", admitereResults.filter((_, i) => i !== idx));
  };

  // Custom Sections Handlers (Simulări)
  const handleCreateSection = () => {
    const title = newSecTitle.trim();
    if (!title) return;
    const slug = (newSecSlug.trim() || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const id = `sim-${Date.now()}`;

    const newSec: CustomResultSection = {
      id,
      slug,
      title,
      description: newSecDesc.trim(),
      year: newSecYear,
      type: newSecType,
      entries: [
        {
          id: `SIM-01`,
          romana: "9.00",
          mate: "9.00",
          proba3: newSecType === "bac" ? "9.00" : undefined,
          medie: "9.00",
          specializare: specializari[0] || "Matematică-Informatică",
          details: "Reușit",
          year: newSecYear,
        },
      ],
    };

    updateCustomSections([...customSections, newSec]);
    setSelectedSectionId(id);
    setIsCreatingSection(false);
    setNewSecTitle("");
    setNewSecSlug("");
    setNewSecDesc("");
  };

  const handleDeleteSection = (secId: string) => {
    const next = customSections.filter((s) => s.id !== secId);
    updateCustomSections(next);
    if (selectedSectionId === secId) {
      setSelectedSectionId(next[0]?.id || "");
    }
  };

  const updateActiveSectionMeta = (patch: Partial<CustomResultSection>) => {
    if (!activeSection) return;
    const nextList = customSections.map((s) =>
      s.id === activeSection.id ? { ...s, ...patch } : s
    );
    updateCustomSections(nextList);
  };

  const addCustomRow = () => {
    if (!activeSection) return;
    const isBac = activeSection.type !== "admitere";
    const nextRow: ResultEntry = {
      id: `SIM-${String((activeSection.entries?.length || 0) + 1).padStart(2, "0")}`,
      romana: "9.00",
      mate: "9.00",
      proba3: isBac ? "9.00" : undefined,
      medie: "9.00",
      specializare: specializari[0] || "Matematică-Informatică",
      details: "Reușit",
      year: activeSection.year || 2025,
    };
    const nextList = customSections.map((s) =>
      s.id === activeSection.id
        ? { ...s, entries: [...(s.entries || []), nextRow] }
        : s
    );
    updateCustomSections(nextList);
  };

  const updateCustomRow = (rowIdx: number, patch: Partial<ResultEntry>) => {
    if (!activeSection) return;
    const isBac = activeSection.type !== "admitere";
    const entries = [...(activeSection.entries || [])];
    const current = { ...entries[rowIdx], ...patch };

    if (patch.romana !== undefined || patch.mate !== undefined || patch.proba3 !== undefined) {
      const r = parseFloat(String(current.romana || "0"));
      const m = parseFloat(String(current.mate || "0"));
      const p = parseFloat(String(current.proba3 || "0"));
      if (isBac) {
        if (!isNaN(r) && !isNaN(m) && !isNaN(p) && r > 0 && m > 0 && p > 0) {
          current.medie = ((r + m + p) / 3).toFixed(2);
        }
      } else {
        if (!isNaN(r) && !isNaN(m) && r > 0 && m > 0) {
          current.medie = ((r + m) / 2).toFixed(2);
        }
      }
    }

    entries[rowIdx] = current;
    const nextList = customSections.map((s) =>
      s.id === activeSection.id ? { ...s, entries } : s
    );
    updateCustomSections(nextList);
  };

  const deleteCustomRow = (rowIdx: number) => {
    if (!activeSection) return;
    const entries = (activeSection.entries || []).filter((_, i) => i !== rowIdx);
    const nextList = customSections.map((s) =>
      s.id === activeSection.id ? { ...s, entries } : s
    );
    updateCustomSections(nextList);
  };

  // Concursuri Handlers
  const uniqueContestDisciplines = useMemo(() => {
    const set = new Set<string>();
    contestResults.forEach((c) => {
      const d = c.discipline || c.specializare;
      if (d && d.trim()) set.add(d.trim());
    });
    return Array.from(set).sort();
  }, [contestResults]);

  const uniqueContestYears = useMemo(() => {
    const set = new Set<number>();
    contestResults.forEach((c) => {
      if (typeof c.year === "number" && c.year > 1900) set.add(c.year);
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [contestResults]);

  const addContestRow = () => {
    const next: ResultEntry = {
      id: `contest-${Date.now()}`,
      year: new Date().getFullYear(),
      contestName: "Olimpiadă / Concurs Nou",
      discipline: uniqueContestDisciplines[0] || "General",
      stage: "Etapa Județeană",
      award: "Premiul I",
      student: "",
      mentor: "",
      details: "",
      promoted: "Premiul I",
      countyAverage: "Etapa Județeană",
      specializare: uniqueContestDisciplines[0] || "General",
    };
    updateGroup("contestResults", [next, ...contestResults]);
  };

  const updateContestRow = (idx: number, patch: Partial<ResultEntry>) => {
    const next = [...contestResults];
    const current = next[idx];
    const updated = { ...current, ...patch };

    // Synchronize legacy fields
    if (patch.award !== undefined) updated.promoted = patch.award;
    if (patch.stage !== undefined) updated.countyAverage = patch.stage;
    if (patch.discipline !== undefined) updated.specializare = patch.discipline;
    if (patch.contestName !== undefined) {
      if (!updated.details || updated.details === current.contestName) {
        updated.details = patch.contestName;
      }
    }

    next[idx] = updated;
    updateGroup("contestResults", next);
  };

  const duplicateContestRow = (idx: number) => {
    const item = contestResults[idx];
    const duplicated: ResultEntry = {
      ...item,
      id: `contest-${Date.now()}`,
      student: item.student ? `${item.student} (Copie)` : "",
    };
    const next = [...contestResults];
    next.splice(idx + 1, 0, duplicated);
    updateGroup("contestResults", next);
  };

  const deleteContestRow = (idx: number) => {
    updateGroup("contestResults", contestResults.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={activeTab === "bac" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("bac")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <GraduationCap className="mr-2 size-4" />
            Rezultate BAC ({bacResults.length})
          </Button>

          <Button
            type="button"
            variant={activeTab === "admitere" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("admitere")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Award className="mr-2 size-4" />
            Rezultate Admitere ({admIndividual.length})
          </Button>

          <Button
            type="button"
            variant={activeTab === "istoric" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("istoric")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <History className="mr-2 size-4" />
            Istoric medii ({admIstoric.length})
          </Button>

          <Button
            type="button"
            variant={activeTab === "sectiuni-noi" || activeTab === "simulari" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("sectiuni-noi")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <ClipboardCheck className="mr-2 size-4" />
            Sectiuni-noi ({customSections.length})
          </Button>

          <Button
            type="button"
            variant={activeTab === "specializari" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("specializari")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <SlidersHorizontal className="mr-2 size-4" />
            Profile & Filtre ({specializari.length})
          </Button>

          <Button
            type="button"
            variant={activeTab === "contest" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("contest")}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Trophy className="mr-2 size-4" />
            Olimpiade & Concursuri ({contestResults.length})
          </Button>
        </div>
      </div>

      {/* 1. BAC TAB */}
      {activeTab === "bac" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/30 p-4 rounded-xl border border-border">
            <div>
              <h4 className="text-base font-bold text-foreground">
                Tabel Rezultate Examenul de Bacalaureat
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Editați ID-ul candidatului, notele la Română, Matematică, Proba 3 și media se calculează automat.
              </p>
            </div>
            <Button type="button" size="sm" onClick={addBacRow} className="rounded-xl">
              <Plus className="size-4 mr-1.5" />
              Adaugă candidat
            </Button>
          </div>

          <Card className="p-0 overflow-hidden rounded-2xl border border-border">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase font-bold">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">ID Candidat</th>
                    <th className="px-4 py-3">Nota Română</th>
                    <th className="px-4 py-3">Nota Mate</th>
                    <th className="px-4 py-3">Proba 3</th>
                    <th className="px-4 py-3 font-bold text-primary">Medie BAC</th>
                    <th className="px-4 py-3">Profil / Specializare</th>
                    <th className="px-4 py-3 text-right">Acțiuni</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {bacResults.map((item, idx) => (
                    <tr key={idx} className="hover:bg-muted/20">
                      <td className="px-4 py-2 font-mono text-muted-foreground">{idx + 1}</td>
                      <td className="px-4 py-2">
                        <Input
                          value={item.id || ""}
                          onChange={(e) => updateBacRow(idx, { id: e.target.value })}
                          className="h-8 text-xs font-mono font-bold w-32 rounded-lg"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          value={String(item.romana || "")}
                          onChange={(e) => updateBacRow(idx, { romana: e.target.value })}
                          className="h-8 text-xs font-mono w-20 text-center rounded-lg"
                          placeholder="9.50"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          value={String(item.mate || "")}
                          onChange={(e) => updateBacRow(idx, { mate: e.target.value })}
                          className="h-8 text-xs font-mono w-20 text-center rounded-lg"
                          placeholder="9.80"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          value={String(item.proba3 || "")}
                          onChange={(e) => updateBacRow(idx, { proba3: e.target.value })}
                          className="h-8 text-xs font-mono w-20 text-center rounded-lg"
                          placeholder="9.70"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          value={String(item.medie || "")}
                          onChange={(e) => updateBacRow(idx, { medie: e.target.value })}
                          className="h-8 text-xs font-mono font-bold w-20 text-center bg-primary/10 text-primary border-primary/30 rounded-lg"
                          placeholder="9.66"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <select
                          value={item.specializare || specializari[0] || ""}
                          onChange={(e) => updateBacRow(idx, { specializare: e.target.value })}
                          className="h-8 text-xs w-48 rounded-lg border border-input bg-background px-2.5 font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          {specializari.map((spec) => (
                            <option key={spec} value={spec}>
                              {spec}
                            </option>
                          ))}
                          {item.specializare && !specializari.includes(item.specializare) && (
                            <option value={item.specializare}>{item.specializare}</option>
                          )}
                        </select>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteBacRow(idx)}
                          className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg"
                          title="Șterge"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* 2. ADMITERE TAB */}
      {activeTab === "admitere" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/30 p-4 rounded-xl border border-border">
            <div>
              <h4 className="text-base font-bold text-foreground">
                Tabel Rezultate Admitere Clasa a IX-a
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Editați ID-ul elevului, nota la Română, Matematică, anul sesiunii (An) — media de admitere se calculează automat.
              </p>
            </div>
            <Button type="button" size="sm" onClick={addAdmitereRow} className="rounded-xl">
              <Plus className="size-4 mr-1.5" />
              Adaugă elev
            </Button>
          </div>

          <Card className="p-0 overflow-hidden rounded-2xl border border-border">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase font-bold">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">ID Elev</th>
                    <th className="px-4 py-3">Nota Română (EN)</th>
                    <th className="px-4 py-3">Nota Mate (EN)</th>
                    <th className="px-4 py-3 font-bold text-primary">Medie Admitere</th>
                    <th className="px-4 py-3">Profil Repartizat</th>
                    <th className="px-4 py-3">An</th>
                    <th className="px-4 py-3 text-right">Acțiuni</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {admIndividual.map(({ row: item, idx }) => (
                    <tr key={idx} className="hover:bg-muted/20">
                      <td className="px-4 py-2 font-mono text-muted-foreground">{idx + 1}</td>
                      <td className="px-4 py-2">
                        <Input
                          value={item.id || ""}
                          onChange={(e) => updateAdmitereRow(idx, { id: e.target.value })}
                          className="h-8 text-xs font-mono font-bold w-32 rounded-lg"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          value={String(item.romana || "")}
                          onChange={(e) => updateAdmitereRow(idx, { romana: e.target.value })}
                          className="h-8 text-xs font-mono w-24 text-center rounded-lg"
                          placeholder="9.20"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          value={String(item.mate || "")}
                          onChange={(e) => updateAdmitereRow(idx, { mate: e.target.value })}
                          className="h-8 text-xs font-mono w-24 text-center rounded-lg"
                          placeholder="9.50"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          value={String(item.medie || "")}
                          onChange={(e) => updateAdmitereRow(idx, { medie: e.target.value })}
                          className="h-8 text-xs font-mono font-bold w-24 text-center bg-primary/10 text-primary border-primary/30 rounded-lg"
                          placeholder="9.35"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <select
                          value={item.specializare || specializari[0] || ""}
                          onChange={(e) => updateAdmitereRow(idx, { specializare: e.target.value })}
                          className="h-8 text-xs w-48 rounded-lg border border-input bg-background px-2.5 font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          {specializari.map((spec) => (
                            <option key={spec} value={spec}>
                              {spec}
                            </option>
                          ))}
                          {item.specializare && !specializari.includes(item.specializare) && (
                            <option value={item.specializare}>{item.specializare}</option>
                          )}
                        </select>
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          type="number"
                          value={String(item.year || "")}
                          onChange={(e) => updateAdmitereRow(idx, { year: Number(e.target.value) })}
                          className="h-8 text-xs font-mono w-20 text-center rounded-lg"
                          placeholder={String(new Date().getFullYear())}
                        />
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteAdmitereRow(idx)}
                          className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg"
                          title="Șterge"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* 2b. ISTORIC MEDII TAB */}
      {activeTab === "istoric" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/30 p-4 rounded-xl border border-border">
            <div>
              <h4 className="text-base font-bold text-foreground">Istoric medii de admitere (ani anteriori)</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Introduceți un an și se generează automat câte un rând pentru fiecare profil existent. Completați pentru fiecare profil: ultima medie de intrare și numărul de elevi admiși. Apare doar pe pagina „Medii ani anteriori”, nu în tabelul oficial.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Input
                type="number"
                value={String(newIstoricYear || "")}
                onChange={(e) => setNewIstoricYear(Number(e.target.value))}
                className="h-9 text-xs font-mono w-24 text-center rounded-xl"
                placeholder="2024"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addIstoricYear();
                  }
                }}
              />
              <Button type="button" size="sm" onClick={addIstoricYear} className="rounded-xl">
                <Plus className="size-4 mr-1.5" />
                Adaugă anul cu toate profilele
              </Button>
            </div>
          </div>

          {istoricByYear.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
              <History className="size-10 mx-auto text-muted-foreground/40 mb-3" />
              <p className="font-semibold text-sm text-foreground">Nu există încă ani în istoric</p>
              <p className="text-xs mt-1">
                Introduceți anul (ex. 2024) mai sus și apăsați „Adaugă anul cu toate profilele”.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {istoricByYear.map(({ year, rows }) => {
                const missing = specializari.filter(
                  (spec) => !rows.some(({ row }) => row.specializare === spec)
                );

                return (
                  <Card key={year} className="p-0 overflow-hidden rounded-2xl border border-border">
                    <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/30 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleIstoricYear(year)}
                        className="flex items-center gap-3 text-left transition-colors hover:text-primary"
                        title={collapsedYears.has(year) ? "Extinde anul" : "Restrânge anul"}
                      >
                        <ChevronDown
                          className={`size-4 shrink-0 text-muted-foreground transition-transform ${
                            collapsedYears.has(year) ? "-rotate-90" : ""
                          }`}
                        />
                        <span className="inline-flex items-center rounded-lg bg-primary/10 px-3 py-1 text-sm font-bold font-mono text-primary">
                          {year}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {rows.length} {rows.length === 1 ? "profil" : "profiluri"}
                        </span>
                      </button>
                      <div className="flex items-center gap-2">
                        {missing.length > 0 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addMissingIstoricForYear(year)}
                            className="h-8 rounded-lg text-xs"
                          >
                            <Plus className="size-3.5 mr-1" />
                            Adaugă profiluri lipsă ({missing.length})
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteIstoricYear(year)}
                          className="h-8 rounded-lg text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="size-3.5 mr-1" />
                          Șterge anul
                        </Button>
                      </div>
                    </div>

                    {!collapsedYears.has(year) && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-muted/20 border-b border-border text-muted-foreground uppercase font-bold">
                          <tr>
                            <th className="px-4 py-2.5">Profil / Specializare</th>
                            <th className="px-4 py-2.5">Ultima medie</th>
                            <th className="px-4 py-2.5">Elevi admiși</th>
                            <th className="px-4 py-2.5 text-right">Acțiuni</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {rows.map(({ row, idx }) => (
                            <tr key={idx} className="hover:bg-muted/10">
                              <td className="px-4 py-2">
                                <select
                                  value={row.specializare || specializari[0] || ""}
                                  onChange={(e) => updateIstoricRow(idx, { specializare: e.target.value })}
                                  className="h-8 text-xs w-48 rounded-lg border border-input bg-background px-2.5 font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                                >
                                  {specializari.map((spec) => (
                                    <option key={spec} value={spec}>
                                      {spec}
                                    </option>
                                  ))}
                                  {row.specializare && !specializari.includes(row.specializare) && (
                                    <option value={row.specializare}>{row.specializare}</option>
                                  )}
                                </select>
                              </td>
                              <td className="px-4 py-2">
                                <Input
                                  value={String(row.medie || "")}
                                  onChange={(e) => updateIstoricRow(idx, { medie: e.target.value })}
                                  className="h-8 text-xs font-mono font-bold w-24 text-center bg-primary/10 text-primary border-primary/30 rounded-lg"
                                  placeholder="7.50"
                                />
                              </td>
                              <td className="px-4 py-2">
                                <Input
                                  type="number"
                                  value={String(row.admittedCount ?? "")}
                                  onChange={(e) =>
                                    updateIstoricRow(idx, {
                                      admittedCount: e.target.value === "" ? 0 : Number(e.target.value),
                                    })
                                  }
                                  className="h-8 text-xs font-mono w-20 text-center rounded-lg"
                                  placeholder="28"
                                />
                              </td>
                              <td className="px-4 py-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => deleteIstoricRow(idx)}
                                  className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg"
                                  title="Șterge rândul"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. SECTIUNI NOI TAB */}
      {(activeTab === "sectiuni-noi" || activeTab === "simulari") && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl border border-border">
            <div>
              <h4 className="text-base font-bold text-foreground">
                Gestiune Secțiuni Noi de Rezultate
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Creați secțiuni noi personalizate de rezultate. Acestea vor genera automat pagini dedicate pe site.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => setIsCreatingSection(!isCreatingSection)}
              className="rounded-xl shrink-0"
            >
              <Plus className="size-4 mr-1.5" />
              {isCreatingSection ? "Anulează" : "Adaugă Secțiune Nouă"}
            </Button>
          </div>

          {/* Formular creare sectiune */}
          {isCreatingSection && (
            <Card className="p-5 rounded-2xl border border-primary/30 bg-primary/5 space-y-4">
              <h5 className="font-bold text-sm text-foreground">Creare Secțiune Nouă</h5>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Titlu Secțiune</label>
                  <Input
                    value={newSecTitle}
                    onChange={(e) => {
                      setNewSecTitle(e.target.value);
                      if (!newSecSlug || newSecSlug === newSecTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")) {
                        setNewSecSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                      }
                    }}
                    placeholder="ex: Simulare Examen Bacalaureat"
                    className="mt-1 h-9 text-xs rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">URL Slug</label>
                  <Input
                    value={newSecSlug}
                    onChange={(e) => setNewSecSlug(e.target.value)}
                    placeholder="ex: simulare-bac"
                    className="mt-1 h-9 text-xs font-mono rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">Tip Șablon Note</label>
                  <select
                    value={newSecType}
                    onChange={(e) => setNewSecType(e.target.value as "bac" | "admitere")}
                    className="mt-1 h-9 w-full text-xs rounded-xl border border-input bg-background px-3 font-medium"
                  >
                    <option value="bac">Bacalaureat (Română + Mate + Proba 3)</option>
                    <option value="admitere">Admitere / EN (Română + Mate)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground">An Sesiune</label>
                  <Input
                    type="number"
                    value={newSecYear}
                    onChange={(e) => setNewSecYear(Number(e.target.value))}
                    className="mt-1 h-9 text-xs font-mono rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Descriere scurtă</label>
                <Input
                  value={newSecDesc}
                  onChange={(e) => setNewSecDesc(e.target.value)}
                  placeholder="ex: Rezultatele obținute de elevii claselor a XII-a..."
                  className="mt-1 h-9 text-xs rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreatingSection(false)}
                  className="rounded-xl text-xs"
                >
                  Renunță
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleCreateSection}
                  className="rounded-xl text-xs"
                >
                  Salvează și Deschide
                </Button>
              </div>
            </Card>
          )}

          {/* Selector sectiuni existente */}
          {customSections.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground mr-1">Alege secțiunea:</span>
                {customSections.map((sec) => (
                  <Button
                    key={sec.id}
                    type="button"
                    variant={activeSection?.id === sec.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedSectionId(sec.id)}
                    className="rounded-xl text-xs font-medium"
                  >
                    {sec.title} ({sec.entries?.length || 0})
                  </Button>
                ))}
              </div>

              {activeSection && (
                <div className="space-y-4 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20 p-4 rounded-2xl border border-border">
                    <div className="space-y-1 flex-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <Input
                          value={activeSection.title}
                          onChange={(e) => updateActiveSectionMeta({ title: e.target.value })}
                          className="h-8 font-bold text-sm rounded-lg"
                        />
                        <a
                          href={`/rezultate/${activeSection.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline shrink-0"
                          title="Deschide pagina publică"
                        >
                          <ExternalLink className="size-3.5" />
                          /rezultate/{activeSection.slug}
                        </a>
                      </div>
                      <Input
                        value={activeSection.description || ""}
                        onChange={(e) => updateActiveSectionMeta({ description: e.target.value })}
                        placeholder="Descrierea secțiunii..."
                        className="h-7 text-xs text-muted-foreground rounded-lg"
                      />
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Button
                        type="button"
                        size="sm"
                        onClick={addCustomRow}
                        className="rounded-xl text-xs"
                      >
                        <Plus className="size-3.5 mr-1" />
                        Adaugă candidat
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSection(activeSection.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl text-xs"
                      >
                        <Trash2 className="size-3.5 mr-1" />
                        Șterge Secțiunea
                      </Button>
                    </div>
                  </div>

                  {/* Tabel candidati sectiune */}
                  <Card className="p-0 overflow-hidden rounded-2xl border border-border">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase font-bold">
                          <tr>
                            <th className="px-4 py-3">#</th>
                            <th className="px-4 py-3">ID Candidat</th>
                            <th className="px-4 py-3">Nota Română</th>
                            <th className="px-4 py-3">Nota Mate</th>
                            {activeSection.type !== "admitere" && <th className="px-4 py-3">Proba 3</th>}
                            <th className="px-4 py-3 font-bold text-primary">Medie</th>
                            <th className="px-4 py-3">Profil / Specializare</th>
                            <th className="px-4 py-3 text-right">Acțiuni</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {(activeSection.entries || []).map((item, idx) => (
                            <tr key={idx} className="hover:bg-muted/20">
                              <td className="px-4 py-2 font-mono text-muted-foreground">{idx + 1}</td>
                              <td className="px-4 py-2">
                                <Input
                                  value={item.id || ""}
                                  onChange={(e) => updateCustomRow(idx, { id: e.target.value })}
                                  className="h-8 text-xs font-mono font-bold w-32 rounded-lg"
                                />
                              </td>
                              <td className="px-4 py-2">
                                <Input
                                  value={String(item.romana || "")}
                                  onChange={(e) => updateCustomRow(idx, { romana: e.target.value })}
                                  className="h-8 text-xs font-mono w-20 text-center rounded-lg"
                                  placeholder="9.00"
                                />
                              </td>
                              <td className="px-4 py-2">
                                <Input
                                  value={String(item.mate || "")}
                                  onChange={(e) => updateCustomRow(idx, { mate: e.target.value })}
                                  className="h-8 text-xs font-mono w-20 text-center rounded-lg"
                                  placeholder="9.00"
                                />
                              </td>
                              {activeSection.type !== "admitere" && (
                                <td className="px-4 py-2">
                                  <Input
                                    value={String(item.proba3 || "")}
                                    onChange={(e) => updateCustomRow(idx, { proba3: e.target.value })}
                                    className="h-8 text-xs font-mono w-20 text-center rounded-lg"
                                    placeholder="9.00"
                                  />
                                </td>
                              )}
                              <td className="px-4 py-2">
                                <Input
                                  value={String(item.medie || "")}
                                  onChange={(e) => updateCustomRow(idx, { medie: e.target.value })}
                                  className="h-8 text-xs font-mono font-bold w-20 text-center bg-primary/10 text-primary border-primary/30 rounded-lg"
                                  placeholder="9.00"
                                />
                              </td>
                              <td className="px-4 py-2">
                                <select
                                  value={item.specializare || specializari[0] || ""}
                                  onChange={(e) => updateCustomRow(idx, { specializare: e.target.value })}
                                  className="h-8 text-xs w-48 rounded-lg border border-input bg-background px-2.5 font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                                >
                                  {specializari.map((spec) => (
                                    <option key={spec} value={spec}>
                                      {spec}
                                    </option>
                                  ))}
                                  {item.specializare && !specializari.includes(item.specializare) && (
                                    <option value={item.specializare}>{item.specializare}</option>
                                  )}
                                </select>
                              </td>
                              <td className="px-4 py-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => deleteCustomRow(idx)}
                                  className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg"
                                  title="Șterge"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
              <ClipboardCheck className="size-10 mx-auto text-muted-foreground/40 mb-3" />
              <p className="font-semibold text-sm text-foreground">Nu există nicio secțiune nouă creată</p>
              <p className="text-xs mt-1">Apăsați pe butonul „Adaugă Secțiune Nouă” de mai sus pentru a crea prima secțiune nouă.</p>
            </div>
          )}
        </div>
      )}

      {/* 4. SPECIALIZARI / PROFILE TAB */}
      {activeTab === "specializari" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl border border-border">
            <div>
              <h4 className="text-base font-bold text-foreground">
                Configurare Profile & Specializări Oficiale ale Liceului
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Acestea reprezintă opțiunile de filtrare rapidă pe paginile de rezultate și opțiunile din listele de elevi.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={newSpecName}
                onChange={(e) => setNewSpecName(e.target.value)}
                placeholder="Nume profil nou (ex: Matematică-Informatică)..."
                className="h-9 text-xs rounded-xl w-64"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSpecializare();
                  }
                }}
              />
              <Button
                type="button"
                size="sm"
                onClick={addSpecializare}
                className="rounded-xl shrink-0"
              >
                <Plus className="size-4 mr-1.5" />
                Adaugă
              </Button>
            </div>
          </div>

          <Card className="p-0 overflow-hidden rounded-2xl border border-border">
            <div className="divide-y divide-border/60">
              {specializari.map((spec, idx) => {
                const bacCount = bacResults.filter(
                  (r) => r.specializare?.toLowerCase().trim() === spec.toLowerCase().trim()
                ).length;
                const admCount = admitereResults.filter(
                  (r) => r.specializare?.toLowerCase().trim() === spec.toLowerCase().trim()
                ).length;

                return (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 hover:bg-muted/20 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-mono font-bold text-muted-foreground">
                        {idx + 1}
                      </span>
                      <Input
                        value={spec}
                        onChange={(e) => updateSpecializareItem(idx, e.target.value)}
                        className="h-9 text-xs font-semibold max-w-sm rounded-lg"
                      />
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                          {bacCount} elevi BAC
                        </span>
                        <span className="rounded-md bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                          {admCount} elevi Admitere
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteSpecializareItem(idx)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 rounded-lg px-2.5 text-xs"
                      >
                        <Trash2 className="size-3.5 mr-1" />
                        Șterge
                      </Button>
                    </div>
                  </div>
                );
              })}

              {specializari.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-xs">
                  Nu este definit niciun profil. Adăugați unul folosind câmpul de mai sus.
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* 5. CONTESTS TAB */}
      {activeTab === "contest" && (
        <div className="space-y-4">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/30 p-4 rounded-2xl border border-border">
            <div>
              <h4 className="text-base font-bold text-foreground flex items-center gap-2">
                <Trophy className="size-5 text-primary" />
                Olimpiade &amp; Concursuri Școlare ({contestResults.length})
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Gestionați rezultatele pe ani, discipline deschise, etape, premii, elevi și profesori îndrumători.
              </p>
            </div>
            <Button type="button" size="sm" onClick={addContestRow} className="rounded-xl shrink-0">
              <Plus className="size-4 mr-1.5" />
              Adaugă rezultat concurs
            </Button>
          </div>

          {/* Datalists for Autocomplete Suggestions */}
          <datalist id="disciplines-datalist">
            {uniqueContestDisciplines.map((d) => (
              <option key={d} value={d} />
            ))}
            <option value="Matematică" />
            <option value="Informatică &amp; TIC" />
            <option value="Biologie" />
            <option value="Fizică" />
            <option value="Chimie" />
            <option value="Limba și Literatura Română" />
            <option value="Limba Engleză" />
            <option value="Limba Franceză" />
            <option value="Istorie" />
            <option value="Geografie" />
            <option value="Științe Socio-Umane" />
            <option value="Sănătate &amp; Asistență Medicală" />
            <option value="Robotică &amp; STEM" />
            <option value="Educație Fizică și Sport" />
          </datalist>

          <datalist id="stages-datalist">
            <option value="Etapa Județeană" />
            <option value="Etapa Națională" />
            <option value="Etapa Regională" />
            <option value="Etapa Locală" />
            <option value="Etapa Internațională" />
          </datalist>

          <datalist id="awards-datalist">
            <option value="Premiul I" />
            <option value="Premiul II" />
            <option value="Premiul III" />
            <option value="Locul I" />
            <option value="Locul II" />
            <option value="Locul III" />
            <option value="Mențiune" />
            <option value="Premiu Special" />
            <option value="Calificare etapa națională" />
            <option value="Diplomă de participare" />
          </datalist>

          {/* Filter & Search Bar within Admin */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-card">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={contestSearchQuery}
                onChange={(e) => setContestSearchQuery(e.target.value)}
                placeholder="Filtrează în admin după concurs, disciplină, elev, profesor..."
                className="pl-9 h-9 rounded-xl text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1">
                <Calendar className="size-3" /> An:
              </span>
              <select
                value={contestYearFilter}
                onChange={(e) => setContestYearFilter(e.target.value)}
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="all">Toți anii</option>
                {uniqueContestYears.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {contestResults
              .map((item, originalIdx) => ({ item, originalIdx }))
              .filter(({ item }) => {
                if (contestYearFilter !== "all" && String(item.year) !== contestYearFilter) {
                  return false;
                }
                const q = contestSearchQuery.toLowerCase().trim();
                if (q.length > 0) {
                  const text = [
                    item.contestName || item.details || "",
                    item.discipline || item.specializare || "",
                    item.stage || item.countyAverage || "",
                    item.award || item.promoted || "",
                    item.student || "",
                    item.mentor || "",
                    item.details || "",
                  ].join(" ").toLowerCase();
                  return text.includes(q);
                }
                return true;
              })
              .map(({ item, originalIdx: idx }) => {
                const awardVal = item.award || item.promoted || "";
                const isAward1 = /^(premiul|locul)\s+i\b/i.test(awardVal);
                const isAward2 = /^(premiul|locul)\s+ii\b/i.test(awardVal);
                const isAward3 = /^(premiul|locul)\s+iii\b/i.test(awardVal);

                const badgeColor = isAward1
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                  : isAward2
                  ? "border-slate-400/40 bg-slate-400/10 text-slate-700 dark:text-slate-300"
                  : isAward3
                  ? "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-400"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";

                return (
                  <Card
                    key={item.id || idx}
                    className="p-4 rounded-2xl border border-border bg-card space-y-3 shadow-xs hover:border-primary/40 transition-colors"
                  >
                    {/* Header Row: Year, Distinction Preview, Actions */}
                    <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2.5">
                      <div className="flex items-center gap-2">
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                            An
                          </label>
                          <Input
                            type="number"
                            value={item.year || new Date().getFullYear()}
                            onChange={(e) =>
                              updateContestRow(idx, { year: Number(e.target.value) || 2026 })
                            }
                            className="h-7 text-xs font-bold w-20 rounded-lg"
                          />
                        </div>
                        {awardVal && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold mt-3 ${badgeColor}`}
                          >
                            <Award className="size-3" />
                            {awardVal}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 mt-3">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => duplicateContestRow(idx)}
                          className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                          title="Duplică acest rezultat"
                        >
                          <Copy className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteContestRow(idx)}
                          className="h-7 px-2 text-xs text-red-500 hover:text-red-700"
                          title="Șterge rezultat"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Field 1: Denumire Concurs / Olimpiadă */}
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                        Denumire Concurs / Olimpiadă
                      </label>
                      <Input
                        value={item.contestName || item.details || ""}
                        onChange={(e) => updateContestRow(idx, { contestName: e.target.value })}
                        placeholder="ex: Olimpiada Națională de Matematică"
                        className="h-8 text-xs font-semibold rounded-xl"
                      />
                    </div>

                    {/* Field 2 & 3: Disciplină & Etapă & Premiu */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                          Disciplină / Domeniu
                        </label>
                        <Input
                          list="disciplines-datalist"
                          value={item.discipline || item.specializare || ""}
                          onChange={(e) => updateContestRow(idx, { discipline: e.target.value })}
                          placeholder="ex: Matematică"
                          className="h-8 text-xs rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                          Etapă / Fază
                        </label>
                        <Input
                          list="stages-datalist"
                          value={item.stage || item.countyAverage || ""}
                          onChange={(e) => updateContestRow(idx, { stage: e.target.value })}
                          placeholder="ex: Etapa Județeană"
                          className="h-8 text-xs rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                          Premiu / Distincție
                        </label>
                        <Input
                          list="awards-datalist"
                          value={item.award || item.promoted || ""}
                          onChange={(e) => updateContestRow(idx, { award: e.target.value })}
                          placeholder="ex: Premiul I"
                          className="h-8 text-xs font-semibold rounded-xl"
                        />
                      </div>
                    </div>

                    {/* Field 4 & 5: Elev & Profesor îndrumător */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                          Elev(i) &amp; Clasă
                        </label>
                        <Input
                          value={item.student || ""}
                          onChange={(e) => updateContestRow(idx, { student: e.target.value })}
                          placeholder="ex: Popescu Andrei (clasa a XI-a B)"
                          className="h-8 text-xs rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                          Profesor îndrumător / Coordonator
                        </label>
                        <Input
                          value={item.mentor || ""}
                          onChange={(e) => updateContestRow(idx, { mentor: e.target.value })}
                          placeholder="ex: Prof. Ionescu Carmen"
                          className="h-8 text-xs rounded-xl"
                        />
                      </div>
                    </div>

                    {/* Field 6: Detalii suplimentare */}
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                        Observații / Detalii probă (opțional)
                      </label>
                      <Input
                        value={item.details && item.details !== item.contestName ? item.details : ""}
                        onChange={(e) => updateContestRow(idx, { details: e.target.value })}
                        placeholder="ex: Calificare faza națională, probă de laborator..."
                        className="h-8 text-xs rounded-xl"
                      />
                    </div>
                  </Card>
                );
              })}
          </div>
        </div>
      )}

    </div>
  );
}
