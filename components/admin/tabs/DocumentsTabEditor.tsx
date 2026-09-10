"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, FileText, Plus, Trash2, Upload } from "lucide-react";
import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { GenericEntityTabEditor } from "@/components/admin/tabs/GenericEntityTabEditor";
import { DocumentsSectionEditor } from "@/components/admin/tabs/DocumentsSectionEditor";
import { MagazineSectionEditor } from "@/components/admin/tabs/MagazineSectionEditor";
import {
  isJsonObject,
  type DocumentsAdminView,
  type JsonValue,
  type PathSegment,
} from "@/lib/admin-editor";

interface TimetableRowDraft {
  id: string;
  classId: string;
  className: string;
  day: string;
  interval: string;
  subject: string;
  teacher: string;
  room?: string;
}

interface ParseSummary {
  totalLines: number;
  parsedLines: number;
  rowCount: number;
}

interface ParseDiagnostics {
  tableCount: number;
  skippedSamples: string[];
}

interface ParseResponsePayload {
  ok?: boolean;
  error?: string;
  pdfUrl?: string;
  rows?: TimetableRowDraft[];
  warnings?: string[];
  summary?: ParseSummary;
  diagnostics?: ParseDiagnostics;
  teacherCatalog?: TeacherCatalogEntry[];
}

interface TeacherCatalogEntry {
  name: string;
  subject: string;
}

const SCHEDULE_PDF_PATH: PathSegment[] = ["schedulePdfUrl"];
const DAY_OPTIONS = ["Luni", "Marti", "Miercuri", "Joi", "Vineri"];

const SUBJECT_KEYWORDS_BY_CODE: Record<string, string[]> = {
  FRA: ["FRANCEZA"],
  GER: ["GERMANA"],
  ENG: ["ENGLEZA"],
  RO: ["ROMANA", "LITERATURA ROMANA"],
  MAT: ["MATEMATICA"],
  CHI: ["CHIMIE"],
  FIZ: ["FIZICA"],
  BIO: ["BIOLOGIE"],
  GEO: ["GEOGRAFIE"],
  INF: ["INFORMATICA"],
  TIC: ["INFORMATICA"],
  IST: ["ISTORIE"],
  OPIST: ["ISTORIE"],
  REL: ["RELIGIE"],
  LAT: ["LATINA"],
  PSI: ["PSIHOLOGIE", "SOCIO"],
  LOG: ["SOCIO", "SOCIO UMANE"],
  DIR: ["SOCIO", "SOCIO UMANE", "PSIHOLOGIE"],
  EDF: ["EDUCATIE FIZICA"],
  EDV: ["EDUCATIE FIZICA"],
  EDM: ["EDUCATIE FIZICA"],
  EDA: ["ECONOMIE", "ANTREPRENORIALA"],
  EDU: ["EDUCATIE"],
};

function getCookieValue(name: string) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escapedName}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : "";
}

function normalizeForLookup(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function getSubjectCode(value: string) {
  const normalized = normalizeForLookup(value);
  const firstToken = normalized.split(" ").find((token) => token.length > 1) ?? "";

  if (firstToken.startsWith("OP") && firstToken.length > 2) {
    return firstToken.slice(2);
  }

  return firstToken;
}

function getTeacherCandidatesForSubject(subject: string, teacherCatalog: TeacherCatalogEntry[]) {
  const subjectCode = getSubjectCode(subject);
  const aliases = SUBJECT_KEYWORDS_BY_CODE[subjectCode] ?? [subjectCode];

  if (aliases.length === 0 || !subjectCode) {
    return [];
  }

  const candidates = teacherCatalog.filter((teacher) => {
    const normalizedTeacherSubject = normalizeForLookup(teacher.subject);

    return aliases.some((alias) => normalizedTeacherSubject.includes(normalizeForLookup(alias)));
  });

  return candidates;
}

function readSchedulePdfUrl(value: JsonValue | null) {
  if (!value || !isJsonObject(value)) {
    return "";
  }

  const maybeUrl = value.schedulePdfUrl;
  return typeof maybeUrl === "string" ? maybeUrl : "";
}

function readTimetableRowCount(value: JsonValue | null) {
  if (!value || !isJsonObject(value)) {
    return 0;
  }

  const maybeRows = value.timetableRows;
  return Array.isArray(maybeRows) ? maybeRows.length : 0;
}

export function DocumentsTabEditor({
  draftData,
  selectedSectionKey,
  onSelectSection,
  documentView,
  onValueChange,
  onFileBrowseUpload,
  isPathUploading,
  ...props
}: AdminEntityTabProps) {
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseResult, setParseResult] = useState<ParseResponsePayload | null>(null);
  const [editableRows, setEditableRows] = useState<TimetableRowDraft[]>([]);
  const [teacherCatalog, setTeacherCatalog] = useState<TeacherCatalogEntry[]>([]);
  const [classFilter, setClassFilter] = useState("");
  const [dayFilter, setDayFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");
  const activeDocumentView: DocumentsAdminView = documentView ?? "docs";

  const currentPdfUrl = useMemo(() => readSchedulePdfUrl(draftData), [draftData]);
  const currentRowsCount = useMemo(() => readTimetableRowCount(draftData), [draftData]);
  const filteredDraftData = useMemo(() => {
    if (!draftData || !isJsonObject(draftData)) {
      return draftData;
    }

    if (activeDocumentView === "reviste") {
      return {
        magazineIssues: Array.isArray(draftData.magazineIssues) ? draftData.magazineIssues : [],
      } as JsonValue;
    }

    if (activeDocumentView === "orar") {
      return {
        scheduleBlocks: Array.isArray(draftData.scheduleBlocks) ? draftData.scheduleBlocks : [],
        timetableRows: Array.isArray(draftData.timetableRows) ? draftData.timetableRows : [],
      } as JsonValue;
    }

    return {
      documents: Array.isArray(draftData.documents) ? draftData.documents : [],
    } as JsonValue;
  }, [draftData, activeDocumentView]);

  const visibleSectionKeys = useMemo(() => {
    if (!filteredDraftData || !isJsonObject(filteredDraftData)) {
      return [] as string[];
    }

    return Object.keys(filteredDraftData);
  }, [filteredDraftData]);

  const isSchedulePdfUploading = isPathUploading(SCHEDULE_PDF_PATH);
  const canParseSource =
    currentPdfUrl.trim().length > 0 &&
    currentPdfUrl !== "#" &&
    /^\/documents\/[^\\/]+\.pdf$/i.test(currentPdfUrl);

  useEffect(() => {
    const nextSectionKey = visibleSectionKeys[0];

    if (nextSectionKey && selectedSectionKey !== nextSectionKey) {
      onSelectSection(nextSectionKey);
    }
  }, [onSelectSection, selectedSectionKey, visibleSectionKeys]);

  const classOptions = useMemo(
    () => Array.from(new Set(editableRows.map((row) => row.className))).sort((a, b) => a.localeCompare(b, "ro")),
    [editableRows]
  );

  const subjectOptions = useMemo(
    () => Array.from(new Set(editableRows.map((row) => row.subject))).sort((a, b) => a.localeCompare(b, "ro")),
    [editableRows]
  );

  const teacherOptions = useMemo(
    () =>
      Array.from(new Set(editableRows.map((row) => row.teacher))).sort((a, b) =>
        a.localeCompare(b, "ro")
      ),
    [editableRows]
  );

  const filteredRows = useMemo(() => {
    const normalizedSearch = normalizeForLookup(searchFilter);

    return editableRows.filter((row) => {
      const matchesClass = classFilter ? row.className === classFilter : true;
      const matchesDay = dayFilter ? row.day === dayFilter : true;
      const matchesSubject = subjectFilter ? row.subject === subjectFilter : true;
      const matchesTeacher = teacherFilter ? row.teacher === teacherFilter : true;

      const rowSearch = normalizeForLookup(
        `${row.className} ${row.day} ${row.interval} ${row.subject} ${row.teacher} ${row.room ?? ""}`
      );

      const matchesSearch = normalizedSearch ? rowSearch.includes(normalizedSearch) : true;

      return matchesClass && matchesDay && matchesSubject && matchesTeacher && matchesSearch;
    });
  }, [editableRows, classFilter, dayFilter, subjectFilter, teacherFilter, searchFilter]);

  const previewRows = filteredRows.slice(0, 120);

  const handleSchedulePdfUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.currentTarget.value = "";

    if (!selectedFile) {
      return;
    }

    setParseError(null);

    try {
      await onFileBrowseUpload(SCHEDULE_PDF_PATH, selectedFile);
      setParseResult(null);
      setEditableRows([]);
      setTeacherCatalog([]);
    } catch {
      // Errors are surfaced in the parent editor status area.
    }
  };

  const timetableRowsFromDraft = useMemo(() => {
    if (!draftData || !isJsonObject(draftData) || !Array.isArray(draftData.timetableRows)) {
      return [] as TimetableRowDraft[];
    }
    return draftData.timetableRows as unknown as TimetableRowDraft[];
  }, [draftData]);

  useEffect(() => {
    if (activeDocumentView === "orar" && timetableRowsFromDraft.length > 0 && editableRows.length === 0) {
      setEditableRows(timetableRowsFromDraft);
    }
  }, [activeDocumentView, timetableRowsFromDraft, editableRows.length]);

  const handleRowFieldChange = (
    rowId: string,
    field: "subject" | "teacher" | "room" | "interval" | "day" | "className",
    value: string
  ) => {
    setEditableRows((previousRows) => {
      const updated = previousRows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              [field]: value,
              ...(field === "className"
                ? { classId: value.toLowerCase().replace(/[^a-z0-9]/g, "-") }
                : {}),
            }
          : row
      );
      onValueChange(["timetableRows"], updated as unknown as JsonValue);
      return updated;
    });
  };

  const handleAddRow = () => {
    const selectedClass = classFilter || (classOptions[0] || "Clasa a IX-a A");
    const newRow: TimetableRowDraft = {
      id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      classId: selectedClass.toLowerCase().replace(/[^a-z0-9]/g, "-"),
      className: selectedClass,
      day: dayFilter || "Luni",
      interval: "08:00 - 08:50",
      subject: subjectFilter || "Limba și literatura română",
      teacher: teacherFilter || "Prof. Nespecificat",
      room: "Sala 101",
    };

    setEditableRows((prev) => {
      const updated = [newRow, ...prev];
      onValueChange(["timetableRows"], updated as unknown as JsonValue);
      return updated;
    });
  };

  const handleDeleteRow = (rowId: string) => {
    const target = editableRows.find((r) => r.id === rowId);
    const confirmMsg = target
      ? `Sigur doriți să ștergeți ora "${target.subject}" (${target.day}, ${target.interval}) pentru ${target.className}?`
      : "Sigur doriți să ștergeți această oră din orar?";
    if (!window.confirm(confirmMsg)) return;

    setEditableRows((prev) => {
      const updated = prev.filter((r) => r.id !== rowId);
      onValueChange(["timetableRows"], updated as unknown as JsonValue);
      return updated;
    });
  };

  const getTeacherChoicesForRow = (row: TimetableRowDraft) => {
    const constrainedBySubject = getTeacherCandidatesForSubject(row.subject, teacherCatalog);
    const source = constrainedBySubject.length > 0 ? constrainedBySubject : [];

    const normalizedTeacherNames = new Set<string>();
    const options: TeacherCatalogEntry[] = [];

    for (const teacher of source) {
      const key = normalizeForLookup(teacher.name);

      if (normalizedTeacherNames.has(key)) {
        continue;
      }

      normalizedTeacherNames.add(key);
      options.push(teacher);
    }

    if (row.teacher && !normalizedTeacherNames.has(normalizeForLookup(row.teacher))) {
      options.push({
        name: row.teacher,
        subject: row.subject,
      });
      normalizedTeacherNames.add(normalizeForLookup(row.teacher));
    }

    if (!normalizedTeacherNames.has(normalizeForLookup("Nespecificat"))) {
      options.push({
        name: "Nespecificat",
        subject: row.subject,
      });
    }

    return options;
  };

  const handleParsePdf = async () => {
    if (!canParseSource) {
      setParseError("Pentru procesare, fișierul PDF trebuie să fie încărcat în /documents/.");
      return;
    }

    const csrfToken = getCookieValue("admin_csrf");

    setIsParsing(true);
    setParseError(null);

    try {
      const response = await fetch("/api/admin/orar/parse", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
        body: JSON.stringify({ pdfUrl: currentPdfUrl }),
      });

      const payload = (await response.json()) as ParseResponsePayload;

      if (response.status === 401 || response.status === 403) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok || !payload.ok || !payload.rows || !payload.pdfUrl) {
        throw new Error(payload.error ?? "Procesarea fișierului PDF a eșuat.");
      }

      setParseResult(payload);
      setEditableRows(payload.rows);
      setTeacherCatalog(payload.teacherCatalog ?? []);
      setClassFilter("");
      setDayFilter("");
      setSubjectFilter("");
      setTeacherFilter("");
      setSearchFilter("");
    } catch (error) {
      setParseResult(null);
      setEditableRows([]);
      setTeacherCatalog([]);
      setParseError(error instanceof Error ? error.message : "Eroare necunoscută la procesare.");
    } finally {
      setIsParsing(false);
    }
  };

  const handleApplyParsedRows = () => {
    if (!parseResult?.pdfUrl || editableRows.length === 0) {
      return;
    }

    onValueChange(["schedulePdfUrl"], parseResult.pdfUrl);
    onValueChange(["timetableRows"], editableRows as unknown as JsonValue);
  };

  return (
    <div className="space-y-6">
      {activeDocumentView === "orar" ? (
        <div className="space-y-6 rounded-2xl border border-border bg-background/50 p-4 lg:p-6 shadow-sm">
          {/* Header & Main Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold tracking-tight">Gestiune & Editare Orar Școlar</h3>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Vizualizați și editați orele existente, adăugați manual ore noi sau importați date actualizate dintr-un PDF.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground">
                {editableRows.length} ore în orar
              </span>
              <Button
                type="button"
                onClick={handleAddRow}
                className="gap-2 shadow-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Adaugă oră în orar
              </Button>
            </div>
          </div>

          {/* Collapsible PDF Import Section */}
          <details className="group rounded-xl border border-border/80 bg-muted/10 p-4 transition-all">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-sm text-foreground select-none">
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                Import automat din fișier PDF (opțional)
              </span>
              <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform duration-200">
                ▼
              </span>
            </summary>

            <div className="mt-4 space-y-3 pt-3 border-t border-border/50">
              <p className="text-xs text-muted-foreground">
                Dacă aveți un tabel PDF oficial generat de secretariat, încărcați-l pentru a extrage automat rândurile de orar.
              </p>

              <label className="flex flex-col gap-1.5 text-xs">
                <span className="font-medium text-muted-foreground">Fișier PDF sursă curent</span>
                <Input value={currentPdfUrl} readOnly className="h-8 rounded-lg px-3 text-xs bg-muted/30" />
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="file"
                  accept="application/pdf"
                  className="max-w-md h-9 text-xs"
                  disabled={isSchedulePdfUploading || isParsing}
                  onChange={handleSchedulePdfUpload}
                />
                <Button
                  size="sm"
                  onClick={handleParsePdf}
                  disabled={!canParseSource || isParsing || isSchedulePdfUploading}
                >
                  {isParsing ? "Se procesează..." : "Procesează PDF"}
                </Button>
                {parseResult?.pdfUrl && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleApplyParsedRows}
                  >
                    Înlocuiește orarul cu cel din PDF
                  </Button>
                )}
              </div>

              {parseError ? <p className="text-xs text-red-600 dark:text-red-300">{parseError}</p> : null}

              {parseResult?.summary ? (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  Au fost detectate {parseResult.summary.rowCount} rânduri din {parseResult.summary.totalLines} linii analizate.
                </p>
              ) : null}

              {parseResult?.warnings && parseResult.warnings.length > 0 ? (
                <div className="space-y-1 rounded-lg border border-amber-300/60 bg-amber-50/70 p-2 text-xs text-amber-900 dark:border-amber-400/40 dark:bg-amber-500/10 dark:text-amber-200">
                  {parseResult.warnings.map((warning, index) => (
                    <p key={`warning-${index}`}>{warning}</p>
                  ))}
                </div>
              ) : null}
            </div>
          </details>

          {/* Filtering controls */}
          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
              <label className="text-xs font-medium text-muted-foreground">
                Clasă
                <select
                  className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2.5 text-sm"
                  value={classFilter}
                  onChange={(event) => setClassFilter(event.target.value)}
                >
                  <option value="">Toate clasele</option>
                  {classOptions.map((option) => (
                    <option key={`filter-class-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-medium text-muted-foreground">
                Zi
                <select
                  className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2.5 text-sm"
                  value={dayFilter}
                  onChange={(event) => setDayFilter(event.target.value)}
                >
                  <option value="">Toate zilele</option>
                  {DAY_OPTIONS.map((option) => (
                    <option key={`filter-day-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-medium text-muted-foreground">
                Disciplină
                <select
                  className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2.5 text-sm"
                  value={subjectFilter}
                  onChange={(event) => setSubjectFilter(event.target.value)}
                >
                  <option value="">Toate disciplinele</option>
                  {subjectOptions.map((option) => (
                    <option key={`filter-subject-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-medium text-muted-foreground">
                Profesor
                <select
                  className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2.5 text-sm"
                  value={teacherFilter}
                  onChange={(event) => setTeacherFilter(event.target.value)}
                >
                  <option value="">Toți profesorii</option>
                  {teacherOptions.map((option) => (
                    <option key={`filter-teacher-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-medium text-muted-foreground">
                Căutare liberă
                <Input
                  className="mt-1 h-9"
                  value={searchFilter}
                  onChange={(event) => setSearchFilter(event.target.value)}
                  placeholder="clasă, disciplină, sală..."
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
              <span>
                Afișare: <strong className="text-foreground">{previewRows.length}</strong> din{" "}
                <strong className="text-foreground">{filteredRows.length}</strong> filtrate (total {editableRows.length} ore)
              </span>
              <span>
                Toate modificările se salvează odată cu apăsarea butonului &bdquo;Salvează modificările&rdquo; din antetul paginii.
              </span>
            </div>

            {/* Timetable Table */}
            {previewRows.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-border bg-background">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-muted/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2.5">Clasă</th>
                      <th className="px-3 py-2.5">Zi</th>
                      <th className="px-3 py-2.5">Interval</th>
                      <th className="px-3 py-2.5">Disciplină</th>
                      <th className="px-3 py-2.5">Profesor</th>
                      <th className="px-3 py-2.5">Sală</th>
                      <th className="px-3 py-2.5 text-right">Acțiuni</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {previewRows.map((row) => {
                      const teacherChoices = getTeacherChoicesForRow(row);

                      return (
                        <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-3 py-2">
                            <Input
                              className="h-8 min-w-[130px] text-xs font-medium"
                              value={row.className}
                              onChange={(e) => handleRowFieldChange(row.id, "className", e.target.value)}
                            />
                          </td>
                          <td className="px-3 py-2">
                            <select
                              className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
                              value={row.day}
                              onChange={(e) => handleRowFieldChange(row.id, "day", e.target.value)}
                            >
                              {DAY_OPTIONS.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <Input
                              className="h-8 min-w-[105px] text-xs"
                              value={row.interval}
                              placeholder="08:00 - 08:50"
                              onChange={(e) => handleRowFieldChange(row.id, "interval", e.target.value)}
                            />
                          </td>
                          <td className="px-3 py-2">
                            <Input
                              className="h-8 min-w-[140px] text-xs"
                              value={row.subject}
                              placeholder="Disciplină"
                              onChange={(e) => handleRowFieldChange(row.id, "subject", e.target.value)}
                            />
                          </td>
                          <td className="px-3 py-2">
                            <select
                              className="h-8 min-w-[180px] max-w-[240px] rounded-lg border border-border bg-background px-2 text-xs"
                              value={row.teacher}
                              onChange={(e) => handleRowFieldChange(row.id, "teacher", e.target.value)}
                            >
                              {teacherChoices.map((teacher) => (
                                <option
                                  key={`${row.id}-${teacher.name}-${teacher.subject}`}
                                  value={teacher.name}
                                >
                                  {teacher.name}
                                  {teacher.subject ? ` (${teacher.subject})` : ""}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <Input
                              className="h-8 min-w-[90px] text-xs"
                              value={row.room ?? ""}
                              placeholder="Sală"
                              onChange={(e) => handleRowFieldChange(row.id, "room", e.target.value)}
                            />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(row.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                              title="Șterge ora din orar"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {editableRows.length === 0
                    ? "Orarul este gol. Puteți adăuga manual o oră sau importa un fișier PDF."
                    : "Nu există rânduri pentru filtrele selectate. Modificați filtrele pentru a vizualiza datele."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddRow}
                  className="mt-3 gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  Adaugă prima oră
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {activeDocumentView === "docs" ? (
        <DocumentsSectionEditor
          draftData={draftData}
          onValueChange={onValueChange}
          onFileBrowseUpload={onFileBrowseUpload}
          isPathUploading={isPathUploading}
        />
      ) : null}

      {activeDocumentView === "reviste" ? (
        <MagazineSectionEditor
          draftData={draftData}
          onValueChange={onValueChange}
          onFileBrowseUpload={onFileBrowseUpload}
          isPathUploading={isPathUploading}
        />
      ) : null}
    </div>
  );
}
