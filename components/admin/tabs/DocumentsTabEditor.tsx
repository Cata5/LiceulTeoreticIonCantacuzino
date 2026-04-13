"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { GenericEntityTabEditor } from "@/components/admin/tabs/GenericEntityTabEditor";
import { isJsonObject, type JsonValue, type PathSegment } from "@/lib/admin-editor";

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

type DocumentViewTab = "docs" | "reviste";

const SCHEDULE_PDF_PATH: PathSegment[] = ["schedulePdfUrl"];
const HIDDEN_DOCUMENT_SECTION_KEYS = new Set(["scheduleBlocks", "schedulePdfUrl", "timetableRows"]);
const DOCUMENT_VIEW_TABS: Array<{ value: DocumentViewTab; label: string; sectionKey: string }> = [
  { value: "docs", label: "Docs", sectionKey: "documents" },
  { value: "reviste", label: "Reviste", sectionKey: "magazineIssues" },
];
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
  const [activeDocumentTab, setActiveDocumentTab] = useState<DocumentViewTab>("docs");

  const currentPdfUrl = useMemo(() => readSchedulePdfUrl(draftData), [draftData]);
  const currentRowsCount = useMemo(() => readTimetableRowCount(draftData), [draftData]);
  const activeDocumentSectionKey = useMemo(
    () => DOCUMENT_VIEW_TABS.find((tab) => tab.value === activeDocumentTab)?.sectionKey ?? "documents",
    [activeDocumentTab]
  );
  const filteredDraftData = useMemo(() => {
    if (!draftData || !isJsonObject(draftData)) {
      return draftData;
    }

    const visibleEntries = Object.entries(draftData).filter(
      ([key]) => key === activeDocumentSectionKey && !HIDDEN_DOCUMENT_SECTION_KEYS.has(key)
    );

    return Object.fromEntries(visibleEntries) as JsonValue;
  }, [draftData, activeDocumentSectionKey]);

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
    if (!selectedSectionKey || selectedSectionKey === activeDocumentSectionKey) {
      return;
    }

    if (visibleSectionKeys.length > 0) {
      onSelectSection(activeDocumentSectionKey);
    }
  }, [activeDocumentSectionKey, onSelectSection, selectedSectionKey, visibleSectionKeys]);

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

  const handleRowFieldChange = (
    rowId: string,
    field: "subject" | "teacher" | "room",
    value: string
  ) => {
    setEditableRows((previousRows) =>
      previousRows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              [field]: value,
            }
          : row
      )
    );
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
      setParseError("Pentru parsare, schedulePdfUrl trebuie sa fie un fisier din /documents/*.pdf");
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
        throw new Error(payload.error ?? "Parsarea PDF-ului a esuat.");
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
      setParseError(error instanceof Error ? error.message : "Eroare necunoscuta la parsare.");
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
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-background/40 p-2">
        {DOCUMENT_VIEW_TABS.map((tab) => {
          const isActive = activeDocumentTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setActiveDocumentTab(tab.value);
                onSelectSection(tab.sectionKey);
              }}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-background/50 p-4 lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Import Orar Din PDF</h3>
            <p className="text-sm text-muted-foreground">
              Incarca un PDF in documents, parseaza tabelul si aplica rezultatul in draft inainte de salvare.
            </p>
          </div>
          <span className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
            Randuri curente: {currentRowsCount}
          </span>
        </div>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-muted-foreground">PDF sursa (schedulePdfUrl)</span>
          <Input value={currentPdfUrl} readOnly className="h-9 rounded-xl px-3 shadow-sm" />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="file"
            accept="application/pdf"
            className="max-w-md"
            disabled={isSchedulePdfUploading || isParsing}
            onChange={handleSchedulePdfUpload}
          />
          <Button onClick={handleParsePdf} disabled={!canParseSource || isParsing || isSchedulePdfUploading}>
            {isParsing ? "Se parseaza..." : "Parseaza PDF"}
          </Button>
          <Button
            variant="secondary"
            onClick={handleApplyParsedRows}
            disabled={!parseResult?.pdfUrl || editableRows.length === 0}
          >
            Aplica randurile in draft
          </Button>
        </div>

        {parseError ? <p className="text-sm text-red-600 dark:text-red-300">{parseError}</p> : null}

        {parseResult?.summary ? (
          <p className="text-sm text-muted-foreground">
            Detectat {parseResult.summary.rowCount} randuri din {parseResult.summary.totalLines} linii analizate.
            In preview sunt editabile {editableRows.length} randuri.
          </p>
        ) : null}

        {parseResult?.diagnostics ? (
          <p className="text-xs text-muted-foreground">
            Tabele detectate in PDF: {parseResult.diagnostics.tableCount}
          </p>
        ) : null}

        {parseResult?.warnings && parseResult.warnings.length > 0 ? (
          <div className="space-y-1 rounded-xl border border-amber-300/60 bg-amber-50/70 p-3 text-sm text-amber-900 dark:border-amber-400/40 dark:bg-amber-500/10 dark:text-amber-200">
            {parseResult.warnings.map((warning, index) => (
              <p key={`warning-${index}`}>{warning}</p>
            ))}
          </div>
        ) : null}

        {parseResult?.diagnostics?.skippedSamples && parseResult.diagnostics.skippedSamples.length > 0 ? (
          <details className="rounded-xl border border-border bg-background/70 p-3 text-sm">
            <summary className="cursor-pointer font-medium">Exemple randuri neinterpretate</summary>
            <div className="mt-2 space-y-1 text-muted-foreground">
              {parseResult.diagnostics.skippedSamples.slice(0, 12).map((sample, index) => (
                <p key={`sample-${index}`} className="rounded-md bg-muted/40 px-2 py-1">
                  {sample}
                </p>
              ))}
            </div>
          </details>
        ) : null}

        {editableRows.length > 0 ? (
          <div className="space-y-3">
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-5">
              <label className="text-xs text-muted-foreground">
                Clasa
                <select
                  className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2 text-sm"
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

              <label className="text-xs text-muted-foreground">
                Zi
                <select
                  className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2 text-sm"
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

              <label className="text-xs text-muted-foreground">
                Disciplina
                <select
                  className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2 text-sm"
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

              <label className="text-xs text-muted-foreground">
                Profesor
                <select
                  className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2 text-sm"
                  value={teacherFilter}
                  onChange={(event) => setTeacherFilter(event.target.value)}
                >
                  <option value="">Toti profesorii</option>
                  {teacherOptions.map((option) => (
                    <option key={`filter-teacher-${option}`} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs text-muted-foreground">
                Cautare
                <Input
                  className="mt-1 h-9"
                  value={searchFilter}
                  onChange={(event) => setSearchFilter(event.target.value)}
                  placeholder="clasa, disciplina, sala"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-muted-foreground">
                Preview editabil (primele {previewRows.length} din {filteredRows.length} randuri filtrate)
              </p>
              <p className="text-xs text-muted-foreground">
                Profesorul este limitat la materia detectata, conform listei din pagina Profesori.
              </p>
            </div>

            {previewRows.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-border">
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
                    {previewRows.map((row) => {
                      const teacherChoices = getTeacherChoicesForRow(row);

                      return (
                        <tr key={`${row.id}-${row.day}-${row.interval}`} className="border-t border-border/70">
                          <td className="px-3 py-2 font-medium">{row.className}</td>
                          <td className="px-3 py-2">{row.day}</td>
                          <td className="px-3 py-2">{row.interval}</td>
                          <td className="px-3 py-2">
                            <Input
                              className="h-8 min-w-[120px]"
                              value={row.subject}
                              onChange={(event) =>
                                handleRowFieldChange(row.id, "subject", event.target.value)
                              }
                            />
                          </td>
                          <td className="px-3 py-2">
                            <select
                              className="h-8 min-w-[220px] rounded-lg border border-border bg-background px-2"
                              value={row.teacher}
                              onChange={(event) =>
                                handleRowFieldChange(row.id, "teacher", event.target.value)
                              }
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
                              className="h-8 min-w-[120px]"
                              value={row.room ?? ""}
                              placeholder="Sala"
                              onChange={(event) =>
                                handleRowFieldChange(row.id, "room", event.target.value)
                              }
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
                Nu exista randuri pentru filtrele curente. Ajusteaza filtrele pentru a vedea randurile.
              </p>
            )}
          </div>
        ) : null}
      </div>

      <GenericEntityTabEditor
        {...props}
        draftData={filteredDraftData}
        selectedSectionKey={selectedSectionKey}
        onSelectSection={onSelectSection}
        hiddenSectionKeys={["scheduleBlocks", "schedulePdfUrl", "timetableRows"]}
        onValueChange={onValueChange}
        onFileBrowseUpload={onFileBrowseUpload}
        isPathUploading={isPathUploading}
      />
    </div>
  );
}
