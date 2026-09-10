"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  DoorOpen,
  Edit3,
  GraduationCap,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ClassItem, TeacherItem } from "@/lib/types";
import type { JsonValue, PathSegment } from "@/lib/admin-editor";
import { cn } from "@/lib/utils";

interface ClassesManagerEditorProps {
  draftData: JsonValue | null;
  onValueChange: (path: PathSegment[], value: JsonValue) => void;
}

const LICEU_PRESETS = [
  { letter: "A", profile: "Teoretic", spec: "Matematica-Informatica", room: "Sala 10" },
  { letter: "B", profile: "Teoretic", spec: "Stiinte ale naturii", room: "Sala 12" },
  { letter: "C", profile: "Teoretic", spec: "Stiinte ale naturii", room: "Sala 14" },
  { letter: "D", profile: "Teoretic", spec: "Filologie", room: "Sala 16" },
  { letter: "E", profile: "Teoretic", spec: "Stiinte sociale", room: "Sala 18" },
];

const POSTLICEALA_PRESETS = [
  { code: "AMG I", name: "PL AMG I", spec: "Asistent medical generalist", room: "Laborator Sanitar 1" },
  { code: "AMG II", name: "PL AMG II", spec: "Asistent medical generalist", room: "Laborator Sanitar 2" },
  { code: "AMG III", name: "PL AMG III", spec: "Asistent medical generalist", room: "Laborator Sanitar 3" },
  { code: "AMF I", name: "PL AMF I", spec: "Asistent medical de farmacie", room: "Laborator Farmacie 1" },
  { code: "AMF II", name: "PL AMF II", spec: "Asistent medical de farmacie", room: "Laborator Farmacie 2" },
  { code: "AMF III", name: "PL AMF III", spec: "Asistent medical de farmacie", room: "Laborator Farmacie 3" },
];

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeClassNameForComparison(name: string): string {
  return (name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^clasa\s+a\s+/i, "")
    .replace(/[-\s]+/g, " ")
    .trim()
    .toLowerCase();
}

export function ClassesManagerEditor({
  draftData,
  onValueChange,
}: ClassesManagerEditorProps) {
  const classesList = useMemo(() => {
    if (Array.isArray(draftData)) {
      return draftData as unknown as ClassItem[];
    }
    return [];
  }, [draftData]);

  const existingNamesSet = useMemo(() => {
    const set = new Set<string>();
    classesList.forEach((c) => {
      set.add(normalizeClassNameForComparison(c.name));
    });
    return set;
  }, [classesList]);

  // Teachers list for diriginte dropdown
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  useEffect(() => {
    let isMounted = true;
    fetch("/api/admin/content?entity=teachers", { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (isMounted && payload?.data && Array.isArray(payload.data)) {
          setTeachers(payload.data as TeacherItem[]);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter & Search states
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal / Form states
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Wizard fields
  const [wizardLevel, setWizardLevel] = useState<"liceu" | "postliceala">("liceu");
  const [wizardGrade, setWizardGrade] = useState("IX");
  const [wizardLetter, setWizardLetter] = useState("A");
  const [wizardProfile, setWizardProfile] = useState("Teoretic");
  const [wizardSpec, setWizardSpec] = useState("Stiinte ale naturii");
  const [wizardTeacher, setWizardTeacher] = useState("");
  const [wizardRoom, setWizardRoom] = useState("Sala 12");
  const [wizardStudents, setWizardStudents] = useState("28");
  const [wizardCustomName, setWizardCustomName] = useState("");

  // Filtered classes list
  const filteredClasses = useMemo(() => {
    return classesList.filter((item) => {
      const matchesGrade =
        selectedGradeFilter === "all" ||
        (selectedGradeFilter === "Postliceala"
          ? item.grade?.toLowerCase().includes("postliceal") || item.profile?.toLowerCase().includes("postliceal")
          : item.grade?.toUpperCase() === selectedGradeFilter.toUpperCase());

      const query = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.specialization?.toLowerCase().includes(query) ||
        item.teacher?.toLowerCase().includes(query) ||
        item.room?.toLowerCase().includes(query);

      return matchesGrade && matchesQuery;
    });
  }, [classesList, selectedGradeFilter, searchQuery]);

  // Handler for class deletion
  const handleDeleteClass = (targetClass: ClassItem) => {
    if (!confirm(`Sigur doriți să ștergeți clasa „${targetClass.name}”?`)) {
      return;
    }
    const next = classesList.filter((c) => c.id !== targetClass.id);
    onValueChange([], next as unknown as JsonValue);
    if (editingIndex !== null) setEditingIndex(null);
  };

  // Handler for duplicating a class without collisions
  const handleDuplicateClass = (source: ClassItem) => {
    let copyNum = 1;
    let newName = `${source.name} (Copie)`;
    while (
      classesList.some(
        (c) => normalizeClassNameForComparison(c.name) === normalizeClassNameForComparison(newName)
      )
    ) {
      copyNum++;
      newName = `${source.name} (Copie ${copyNum})`;
    }

    let newSlug = `${source.slug}-copie`;
    let slugNum = 1;
    while (
      classesList.some(
        (c) => c.slug.toLowerCase().trim() === newSlug.toLowerCase().trim()
      )
    ) {
      slugNum++;
      newSlug = `${source.slug}-copie-${slugNum}`;
    }

    const newClass: ClassItem = {
      ...source,
      id: `class-${slugify(newName)}-${Date.now()}`,
      name: newName,
      slug: newSlug,
    };

    const next = [...classesList, newClass];
    onValueChange([], next as unknown as JsonValue);
    const createdIndex = next.length - 1;
    setEditingIndex(createdIndex);
  };

  // Auto-fill wizard fields when level/grade/letter change
  const computedName = useMemo(() => {
    if (wizardCustomName) return wizardCustomName;
    if (wizardLevel === "liceu") {
      return `${wizardGrade} ${wizardLetter}`;
    }
    return `PL ${wizardLetter}`;
  }, [wizardLevel, wizardGrade, wizardLetter, wizardCustomName]);

  const computedSlug = useMemo(() => {
    const base = `${wizardLevel === "liceu" ? wizardGrade : "pl"}-${wizardLetter}-${wizardSpec}`;
    return slugify(base);
  }, [wizardLevel, wizardGrade, wizardLetter, wizardSpec]);

  // Check if wizard class would be a duplicate
  const wizardDuplicateError = useMemo(() => {
    if (!computedName) return null;
    const normName = normalizeClassNameForComparison(computedName);
    const normSlug = computedSlug.toLowerCase().trim();

    const existing = classesList.find((c) => {
      return (
        normalizeClassNameForComparison(c.name) === normName ||
        c.slug.toLowerCase().trim() === normSlug
      );
    });

    if (existing) {
      return `Clasa „${existing.name}” există deja în sistem.`;
    }
    return null;
  }, [classesList, computedName, computedSlug]);

  // Add class via wizard
  const handleSaveWizard = () => {
    if (wizardDuplicateError) {
      alert(wizardDuplicateError);
      return;
    }

    const newId = `class-${slugify(computedName)}-${Date.now()}`;
    const newClass: ClassItem = {
      id: newId,
      name: computedName,
      slug: computedSlug,
      grade: wizardLevel === "liceu" ? wizardGrade : "Postliceala",
      profile: wizardProfile,
      specialization: wizardSpec,
      teacher: wizardTeacher || "Prof. Diriginte",
      room: wizardRoom || "Sala 10",
      students: parseInt(wizardStudents, 10) || 28,
    };

    const next = [...classesList, newClass];
    onValueChange([], next as unknown as JsonValue);
    setIsWizardOpen(false);
    setWizardCustomName("");
  };

  // Bulk Generator State
  const [bulkGrade, setBulkGrade] = useState("IX");
  const [selectedBulkLetters, setSelectedBulkLetters] = useState<string[]>(["A", "B", "C", "D"]);

  const handleToggleBulkLetter = (letter: string) => {
    setSelectedBulkLetters((prev) =>
      prev.includes(letter) ? prev.filter((l) => l !== letter) : [...prev, letter]
    );
  };

  const handleGenerateBulk = () => {
    // Only generate letters that do NOT exist yet
    const lettersToAdd = selectedBulkLetters.filter((letter) => {
      const candidateName = `${bulkGrade} ${letter}`;
      return !existingNamesSet.has(normalizeClassNameForComparison(candidateName));
    });

    if (lettersToAdd.length === 0) {
      alert(`Toate clasele selectate pentru anul ${bulkGrade} există deja în sistem.`);
      return;
    }

    const newClasses: ClassItem[] = lettersToAdd.map((letter) => {
      const preset =
        LICEU_PRESETS.find((p) => p.letter === letter) || {
          letter,
          profile: "Teoretic",
          spec: "Stiinte ale naturii",
          room: "Sala 10",
        };

      const name = `${bulkGrade} ${letter}`;
      const slug = slugify(`${bulkGrade}-${letter}-${preset.spec}`);

      return {
        id: `class-${slugify(name)}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name,
        slug,
        grade: bulkGrade,
        profile: preset.profile,
        specialization: preset.spec,
        teacher: "Prof. Diriginte",
        room: preset.room,
        students: 28,
      };
    });

    const next = [...classesList, ...newClasses];
    onValueChange([], next as unknown as JsonValue);
    setIsBulkOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <GraduationCap className="size-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">
              Administrare & Automatizare Clase
            </h3>
            <p className="text-xs text-muted-foreground">
              {classesList.length} clase configurate în total. Folosiți asistentul automat pentru a adăuga clase rapide fără a introduce manual toți parametrii.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsBulkOpen(true)}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Sparkles className="mr-1.5 size-4 text-amber-600 dark:text-amber-400" />
            Generează promoție nouă (Bulk)
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => setIsWizardOpen(true)}
            className="rounded-xl font-semibold shadow-xs"
          >
            <Plus className="mr-1.5 size-4" />
            Adaugă clasă nouă
          </Button>
        </div>
      </div>

      {/* Filter Tabs & Search Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: `Toate (${classesList.length})` },
            { id: "IX", label: "Clasa a IX-a" },
            { id: "X", label: "Clasa a X-a" },
            { id: "XI", label: "Clasa a XI-a" },
            { id: "XII", label: "Clasa a XII-a" },
            { id: "Postliceala", label: "Postliceală" },
          ].map((tab) => (
            <Button
              key={tab.id}
              type="button"
              variant={selectedGradeFilter === tab.id ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedGradeFilter(tab.id)}
              className="rounded-lg text-xs"
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Caută după clasă, profil, diriginte..."
            className="h-9 rounded-xl pl-8 text-xs"
          />
        </div>
      </div>

      {/* Classes Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredClasses.map((item, index) => {
          const originalIndex = classesList.findIndex((c) => c.id === item.id);
          const isEditing = editingIndex === originalIndex;

          if (isEditing) {
            return (
              <Card
                key={item.id}
                className="col-span-full rounded-2xl border-primary/40 bg-card p-6 shadow-md"
              >
                <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-4">
                  <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <Edit3 className="size-4 text-primary" />
                    Editare Clasă: {item.name}
                  </h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingIndex(null)}
                    className="rounded-lg text-xs"
                  >
                    <Check className="mr-1 size-3.5" /> Finalizează editarea
                  </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                      Denumire Clasă
                    </span>
                    <Input
                      value={item.name}
                      onChange={(e) => {
                        const next = [...classesList];
                        next[originalIndex] = { ...item, name: e.target.value };
                        onValueChange([], next as unknown as JsonValue);
                      }}
                      className="h-9 rounded-lg text-xs font-bold"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                      Nivel / Grade
                    </span>
                    <Input
                      value={item.grade}
                      onChange={(e) => {
                        const next = [...classesList];
                        next[originalIndex] = { ...item, grade: e.target.value };
                        onValueChange([], next as unknown as JsonValue);
                      }}
                      className="h-9 rounded-lg text-xs"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                      Profil
                    </span>
                    <Input
                      value={item.profile}
                      onChange={(e) => {
                        const next = [...classesList];
                        next[originalIndex] = { ...item, profile: e.target.value };
                        onValueChange([], next as unknown as JsonValue);
                      }}
                      className="h-9 rounded-lg text-xs"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                      Specializare
                    </span>
                    <Input
                      value={item.specialization}
                      onChange={(e) => {
                        const next = [...classesList];
                        next[originalIndex] = { ...item, specialization: e.target.value };
                        onValueChange([], next as unknown as JsonValue);
                      }}
                      className="h-9 rounded-lg text-xs"
                    />
                  </label>

                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                      Profesor Diriginte
                    </span>
                    <div className="flex gap-2">
                      <select
                        value={teachers.some((t) => t.name === item.teacher) ? item.teacher : ""}
                        onChange={(e) => {
                          if (e.target.value) {
                            const next = [...classesList];
                            next[originalIndex] = { ...item, teacher: e.target.value };
                            onValueChange([], next as unknown as JsonValue);
                          }
                        }}
                        className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs"
                      >
                        <option value="">Alege din profesori...</option>
                        {teachers.map((t) => (
                          <option key={t.id || t.name} value={t.name}>
                            {t.name} ({t.subject})
                          </option>
                        ))}
                      </select>
                      <Input
                        value={item.teacher}
                        onChange={(e) => {
                          const next = [...classesList];
                          next[originalIndex] = { ...item, teacher: e.target.value };
                          onValueChange([], next as unknown as JsonValue);
                        }}
                        placeholder="Nume diriginte..."
                        className="h-9 flex-1 rounded-lg text-xs"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                      Sala de clasă
                    </span>
                    <Input
                      value={item.room}
                      onChange={(e) => {
                        const next = [...classesList];
                        next[originalIndex] = { ...item, room: e.target.value };
                        onValueChange([], next as unknown as JsonValue);
                      }}
                      className="h-9 rounded-lg text-xs"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                      Număr Elevi
                    </span>
                    <Input
                      type="number"
                      value={item.students}
                      onChange={(e) => {
                        const next = [...classesList];
                        next[originalIndex] = {
                          ...item,
                          students: parseInt(e.target.value, 10) || 0,
                        };
                        onValueChange([], next as unknown as JsonValue);
                      }}
                      className="h-9 rounded-lg text-xs"
                    />
                  </label>
                </div>
              </Card>
            );
          }

          return (
            <Card
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border-border/80 bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                      {item.name}
                    </span>
                    <div>
                      <p className="font-semibold text-foreground text-sm leading-tight">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.profile} · {item.grade}
                      </p>
                    </div>
                  </div>

                  <Badge variant="outline" className="text-[10px] font-normal">
                    {item.specialization}
                  </Badge>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <User className="size-3.5 text-primary shrink-0" />
                    <span className="truncate">Diriginte: <strong className="font-medium text-foreground">{item.teacher || "Nespecificat"}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DoorOpen className="size-3.5 text-muted-foreground shrink-0" />
                    <span>Sală: <strong className="font-medium text-foreground">{item.room || "Nespecificată"}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="size-3.5 text-muted-foreground shrink-0" />
                    <span>Efectiv: <strong className="font-medium text-foreground">{item.students || 0} elevi</strong></span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between border-t border-border/50 pt-3 text-xs">
                <Link
                  href={`/clase/${item.slug}`}
                  target="_blank"
                  className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                >
                  Vezi pagina clasei
                  <ArrowUpRight className="size-3" />
                </Link>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditingIndex(originalIndex)}
                    title="Editează detalii clasă"
                    className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    <Edit3 className="size-3.5" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDuplicateClass(item)}
                    title="Clonează / Duplică această clasă"
                    className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    <Copy className="size-3.5" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteClass(item)}
                    title="Șterge clasa"
                    className="size-7 rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}

        {filteredClasses.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            Nu a fost găsită nicio clasă conform filtrelor selectate.
            <div className="mt-3">
              <Button size="sm" onClick={() => setIsWizardOpen(true)}>
                <Plus className="mr-1.5 size-4" />
                Adaugă o clasă acum
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* WIZARD MODAL */}
      {isWizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-xl rounded-2xl border-border bg-card p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-primary" />
                <h3 className="text-base font-bold text-foreground">
                  Asistent Inteligent: Adăugare Clasă Nouă
                </h3>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsWizardOpen(false)}
                className="size-8 rounded-lg"
              >
                <X className="size-4" />
              </Button>
            </div>

            {/* Level selection */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={wizardLevel === "liceu" ? "default" : "outline"}
                  onClick={() => {
                    setWizardLevel("liceu");
                    setWizardProfile("Teoretic");
                    setWizardSpec("Stiinte ale naturii");
                  }}
                  className="rounded-xl text-xs font-semibold"
                >
                  Învățământ Liceal
                </Button>
                <Button
                  type="button"
                  variant={wizardLevel === "postliceala" ? "default" : "outline"}
                  onClick={() => {
                    setWizardLevel("postliceala");
                    setWizardProfile("Postliceal");
                    setWizardSpec("Asistent medical generalist");
                    setWizardGrade("Postliceala");
                  }}
                  className="rounded-xl text-xs font-semibold"
                >
                  Școală Postliceală
                </Button>
              </div>

              {wizardLevel === "liceu" ? (
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-muted-foreground">Nivel / Clasă</span>
                    <select
                      value={wizardGrade}
                      onChange={(e) => setWizardGrade(e.target.value)}
                      className="h-10 rounded-xl border border-border bg-background px-3 text-sm font-semibold"
                    >
                      <option value="IX">Clasa a IX-a</option>
                      <option value="X">Clasa a X-a</option>
                      <option value="XI">Clasa a XI-a</option>
                      <option value="XII">Clasa a XII-a</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-muted-foreground">Litera / Indicativ</span>
                    <select
                      value={wizardLetter}
                      onChange={(e) => {
                        const l = e.target.value;
                        setWizardLetter(l);
                        const p = LICEU_PRESETS.find((item) => item.letter === l);
                        if (p) {
                          setWizardProfile(p.profile);
                          setWizardSpec(p.spec);
                          setWizardRoom(p.room);
                        }
                      }}
                      className="h-10 rounded-xl border border-border bg-background px-3 text-sm font-bold"
                    >
                      {["A", "B", "C", "D", "E", "F"].map((l) => (
                        <option key={l} value={l}>
                          Litera {l}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-muted-foreground">Nivel Postliceală</span>
                    <select
                      value={wizardLetter}
                      onChange={(e) => {
                        const code = e.target.value;
                        setWizardLetter(code);
                        const p = POSTLICEALA_PRESETS.find((item) => item.code === code);
                        if (p) {
                          setWizardSpec(p.spec);
                          setWizardRoom(p.room);
                        }
                      }}
                      className="h-10 rounded-xl border border-border bg-background px-3 text-sm font-bold"
                    >
                      {POSTLICEALA_PRESETS.map((p) => (
                        <option key={p.code} value={p.code}>
                          {p.name} ({p.spec})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-muted-foreground">Profil</span>
                    <Input
                      value={wizardProfile}
                      onChange={(e) => setWizardProfile(e.target.value)}
                      className="h-10 rounded-xl text-sm"
                    />
                  </label>
                </div>
              )}

              {/* Specialization selection */}
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-muted-foreground">Specializare</span>
                <select
                  value={wizardSpec}
                  onChange={(e) => setWizardSpec(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm"
                >
                  <option value="Stiinte ale naturii">Științe ale naturii (Real)</option>
                  <option value="Matematica-Informatica">Matematică-Informatică (Real)</option>
                  <option value="Filologie">Filologie (Uman)</option>
                  <option value="Stiinte sociale">Științe sociale (Uman)</option>
                  <option value="Asistent medical generalist">Asistent medical generalist (Sanitar)</option>
                  <option value="Asistent medical de farmacie">Asistent medical de farmacie (Sanitar)</option>
                </select>
              </label>

              {/* Teacher selection */}
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-muted-foreground">Profesor Diriginte</span>
                <div className="flex gap-2">
                  <select
                    value={wizardTeacher}
                    onChange={(e) => setWizardTeacher(e.target.value)}
                    className="h-10 rounded-xl border border-border bg-background px-3 text-xs flex-1"
                  >
                    <option value="">Alege din colectivul didactic...</option>
                    {teachers.map((t) => (
                      <option key={t.id || t.name} value={t.name}>
                        {t.name} — {t.subject}
                      </option>
                    ))}
                  </select>
                  <Input
                    value={wizardTeacher}
                    onChange={(e) => setWizardTeacher(e.target.value)}
                    placeholder="Sau scrieți direct..."
                    className="h-10 w-48 rounded-xl text-xs"
                  />
                </div>
              </label>

              {/* Room and students */}
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">Sala de clasă</span>
                  <Input
                    value={wizardRoom}
                    onChange={(e) => setWizardRoom(e.target.value)}
                    placeholder="Sala 12"
                    className="h-10 rounded-xl text-sm"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">Număr elevi</span>
                  <Input
                    type="number"
                    value={wizardStudents}
                    onChange={(e) => setWizardStudents(e.target.value)}
                    placeholder="28"
                    className="h-10 rounded-xl text-sm"
                  />
                </label>
              </div>

              {/* Auto preview box */}
              <div className="rounded-xl border border-border/80 bg-muted/30 p-3 text-xs space-y-1">
                <p className="font-semibold text-foreground">Previzualizare automată:</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                  <span>Denumire: <strong className="text-foreground">{computedName}</strong></span>
                  <span>Slug pagină: <code className="text-primary font-mono">{computedSlug}</code></span>
                </div>
              </div>

              {wizardDuplicateError && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
                  <span className="font-semibold shrink-0">⚠️ Clasă existentă:</span>
                  <span>{wizardDuplicateError} Fără duplicate.</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsWizardOpen(false)}
                className="rounded-xl"
              >
                Anulează
              </Button>
              <Button
                type="button"
                disabled={!!wizardDuplicateError}
                onClick={handleSaveWizard}
                className="rounded-xl font-semibold shadow-sm"
              >
                <Check className="mr-1.5 size-4" />
                Creează clasa
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* BULK GENERATOR MODAL */}
      {isBulkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-lg rounded-2xl border-border bg-card p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-amber-500" />
                <h3 className="text-base font-bold text-foreground">
                  Generează Promoție Nouă de Clase
                </h3>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsBulkOpen(false)}
                className="size-8 rounded-lg"
              >
                <X className="size-4" />
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Selectați anul școlar și bifați clasele pe care doriți să le generați simultan. Clasele care există deja sunt dezactivate automat pentru a preveni duplicatele.
            </p>

            <div className="space-y-4">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-foreground/80">Selectează nivelul</span>
                <select
                  value={bulkGrade}
                  onChange={(e) => setBulkGrade(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-background px-3 text-sm font-semibold"
                >
                  <option value="IX">Clasa a IX-a</option>
                  <option value="X">Clasa a X-a</option>
                  <option value="XI">Clasa a XI-a</option>
                  <option value="XII">Clasa a XII-a</option>
                </select>
              </label>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-foreground/80">Clase de adăugat:</span>
                <div className="space-y-2 rounded-xl border border-border p-3">
                  {LICEU_PRESETS.map((p) => {
                    const candidateName = `${bulkGrade} ${p.letter}`;
                    const isAlreadyExisting = existingNamesSet.has(
                      normalizeClassNameForComparison(candidateName)
                    );
                    const isChecked = !isAlreadyExisting && selectedBulkLetters.includes(p.letter);

                    return (
                      <label
                        key={p.letter}
                        className={cn(
                          "flex items-center justify-between rounded-lg p-2.5 transition-colors text-xs",
                          isAlreadyExisting
                            ? "opacity-50 cursor-not-allowed bg-muted/40"
                            : isChecked
                            ? "bg-primary/10 font-semibold text-primary cursor-pointer"
                            : "hover:bg-muted cursor-pointer"
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isAlreadyExisting}
                            onChange={() => !isAlreadyExisting && handleToggleBulkLetter(p.letter)}
                            className="size-4 rounded accent-primary disabled:opacity-40"
                          />
                          <span>
                            {bulkGrade} {p.letter} ({p.spec})
                          </span>
                        </div>
                        {isAlreadyExisting ? (
                          <Badge
                            variant="outline"
                            className="text-[10px] text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300"
                          >
                            Există deja
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px]">
                            {p.profile}
                          </Badge>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {(() => {
              const newClassesCount = selectedBulkLetters.filter((letter) => {
                const candidateName = `${bulkGrade} ${letter}`;
                return !existingNamesSet.has(normalizeClassNameForComparison(candidateName));
              }).length;

              return (
                <div className="flex justify-end gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsBulkOpen(false)}
                    className="rounded-xl"
                  >
                    Anulează
                  </Button>
                  <Button
                    type="button"
                    disabled={newClassesCount === 0}
                    onClick={handleGenerateBulk}
                    className="rounded-xl font-semibold shadow-sm"
                  >
                    <Plus className="mr-1.5 size-4" />
                    {newClassesCount > 0
                      ? `Generează ${newClassesCount} ${newClassesCount === 1 ? "clasă nouă" : "clase noi"}`
                      : "Clasele selectate există deja"}
                  </Button>
                </div>
              );
            })()}
          </Card>
        </div>
      )}
    </div>
  );
}
