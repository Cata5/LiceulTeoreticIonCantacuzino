import "server-only";

import path from "node:path";
import { pathToFileURL } from "node:url";

import { PDFParse } from "pdf-parse";

import type {
  ClassItem,
  ScheduleBlock,
  TeacherItem,
  TimetableDay,
  TimetableRow,
} from "@/lib/types";

type ClassLike = Pick<ClassItem, "id" | "name">;
type TeacherLike = Pick<TeacherItem, "name" | "subject">;

const PDF_PARSE_WORKER_PATH = path.resolve(
  process.cwd(),
  "node_modules",
  "pdf-parse",
  "dist",
  "pdf-parse",
  "esm",
  "pdf.worker.mjs"
);

PDFParse.setWorker(pathToFileURL(PDF_PARSE_WORKER_PATH).toString());

export interface ParseOrarPdfOptions {
  buffer: Buffer;
  classes: ClassLike[];
  teachers: TeacherLike[];
  scheduleBlocks: ScheduleBlock[];
  maxRows?: number;
}

export interface ParseOrarPdfResult {
  rows: TimetableRow[];
  warnings: string[];
  totalLines: number;
  parsedLines: number;
  skippedSamples: string[];
  tableCount: number;
}

interface LookupEntry {
  id: string;
  name: string;
  normalized: string;
  compact: string;
}

const DAY_NORMALIZED_TO_CANONICAL: Record<string, TimetableDay> = {
  LUNI: "Luni",
  LU: "Luni",
  LUN: "Luni",
  L: "Luni",
  MARTI: "Marti",
  MAR: "Marti",
  MA: "Marti",
  MIERCURI: "Miercuri",
  MIER: "Miercuri",
  MI: "Miercuri",
  JOI: "Joi",
  JO: "Joi",
  J: "Joi",
  VINERI: "Vineri",
  VIN: "Vineri",
  VI: "Vineri",
  V: "Vineri",
  MONDAY: "Luni",
  TUESDAY: "Marti",
  WEDNESDAY: "Miercuri",
  THURSDAY: "Joi",
  FRIDAY: "Vineri",
};

const DAY_REGEX = /\b(LUNI|MARTI|MIERCURI|JOI|VINERI|MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY)\b/;
const INTERVAL_RANGE_REGEX = /(\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2})/g;
const ROOM_PREFIX_REGEX = /^\s*(?:[-,.;:()]+\s*)?(?:SALA|LABORATOR|LAB\.?|CABINET|C[AB])\b/i;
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
  EDV: ["EDUCATIE VIZUALA", "ARTE", "PLASTICA"],
  EDM: ["EDUCATIE MUZICALA"],
  EDA: ["ECONOMIE", "ANTREPRENORIALA"],
  EDU: ["EDUCATIE"],
};

function normalizeForMatch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function compactForMatch(value: string) {
  return normalizeForMatch(value).replace(/\s+/g, "");
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cleanTextCell(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function normalizeTeacherName(value: string) {
  const cleaned = cleanTextCell(value);

  if (!cleaned) {
    return "";
  }

  return cleanTextCell(
    cleaned.replace(/^\s*(?:PROF\.?|PROFESOR)\s+/i, "").replace(/AlexAndra/g, "Alexandra")
  );
}

function parseDay(value: string): TimetableDay | null {
  const normalized = normalizeForMatch(value);
  const tokens = normalized.split(/[^A-Z0-9]+/).filter(Boolean);

  for (const token of tokens) {
    const fromToken = DAY_NORMALIZED_TO_CANONICAL[token];

    if (fromToken) {
      return fromToken;
    }
  }

  const matched = normalized.match(DAY_REGEX);

  if (!matched) {
    return null;
  }

  return DAY_NORMALIZED_TO_CANONICAL[matched[1]] ?? null;
}

function formatClockPart(hourRaw: string, minuteRaw: string) {
  const hour = Number.parseInt(hourRaw, 10);
  const minute = Number.parseInt(minuteRaw, 10);

  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return null;
  }

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }

  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function findIntervalForPeriod(period: number, scheduleBlocks: ScheduleBlock[]) {
  if (period >= 1 && period <= scheduleBlocks.length) {
    return cleanTextCell(scheduleBlocks[period - 1].interval);
  }

  const fromNote = scheduleBlocks.find((block) =>
    new RegExp(`\\b${period}\\b`, "i").test(block.note)
  );

  if (fromNote) {
    return cleanTextCell(fromNote.interval);
  }

  return `Ora ${period}`;
}

function normalizeInterval(rawValue: string, scheduleBlocks: ScheduleBlock[]) {
  const raw = cleanTextCell(rawValue.replace(/[–—]/g, "-"));

  // Match ranges like 14:00 - 14:50 or 14,00-14,50 or 13.00 - 13.50
  // Support : , . as separators
  const rangeMatch = raw.match(/(\d{1,2})[:.,\s](\d{2})\s*-\s*(\d{1,2})[:.,\s](\d{2})/);

  if (rangeMatch) {
    const start = formatClockPart(rangeMatch[1], rangeMatch[2]);
    const end = formatClockPart(rangeMatch[3], rangeMatch[4]);

    if (start && end) {
      return `${start} - ${end}`;
    }
  }

  const oraMatch = raw.match(/\bORA\s*(\d{1,2})\b/i);

  if (oraMatch) {
    const period = Number.parseInt(oraMatch[1], 10);
    if (Number.isFinite(period)) {
      return findIntervalForPeriod(period, scheduleBlocks);
    }
  }

  if (/^\d{1,2}$/.test(raw)) {
    const period = Number.parseInt(raw, 10);
    if (Number.isFinite(period)) {
      return findIntervalForPeriod(period, scheduleBlocks);
    }
  }

  return raw;
}

function splitDelimitedLine(line: string) {
  if (line.includes("|")) {
    return line.split("|").map(cleanTextCell).filter(Boolean);
  }

  if (line.includes(";")) {
    return line.split(";").map(cleanTextCell).filter(Boolean);
  }

  if (line.includes("\t")) {
    return line.split(/\t+/).map(cleanTextCell).filter(Boolean);
  }

  return [];
}

function buildClassLookup(classes: ClassLike[]) {
  return classes.map((item) => ({
    id: item.id,
    name: item.name,
    normalized: normalizeForMatch(item.name),
    compact: compactForMatch(item.name),
  }));
}

function toSyntheticClassId(label: string) {
  const slug = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

  return `class-pdf-${slug || "nespecificata"}`;
}

function normalizeRomanGrade(value: string) {
  const normalized = value.toUpperCase();

  if (["IX", "X", "XI", "XII"].includes(normalized)) {
    return normalized;
  }

  if (normalized === "9") {
    return "IX";
  }

  if (normalized === "10") {
    return "X";
  }

  if (normalized === "11") {
    return "XI";
  }

  if (normalized === "12") {
    return "XII";
  }

  return null;
}

function inferClassLabel(raw: string) {
  const cleaned = cleanTextCell(raw).toUpperCase();

  const liceuMatch =
    cleaned.match(/\b(?:CLASA|CLS\.?)*\s*(IX|X|XI|XII|9|10|11|12)\s*([A-Z])\b/) ??
    cleaned.match(/\b(IX|X|XI|XII)([A-Z])\b/);

  if (liceuMatch) {
    const grade = normalizeRomanGrade(liceuMatch[1]);
    const letter = liceuMatch[2]?.toUpperCase();

    if (grade && letter) {
      return `${grade} ${letter}`;
    }
  }

  const postlicealaMatch = cleaned.match(/\bPL\s+([A-Z]{2,5})\s+([IVX]{1,4})\b/);

  if (postlicealaMatch) {
    return `PL ${postlicealaMatch[1]} ${postlicealaMatch[2]}`;
  }

  return null;
}

function buildSyntheticClassMatch(label: string): LookupEntry {
  const normalizedName = cleanTextCell(label).slice(0, 80) || "Clasa nespecificata";

  return {
    id: toSyntheticClassId(normalizedName),
    name: normalizedName,
    normalized: normalizeForMatch(normalizedName),
    compact: compactForMatch(normalizedName),
  };
}

function findClassMatch(raw: string, classLookup: LookupEntry[]) {
  const normalized = normalizeForMatch(raw);
  const compact = compactForMatch(raw);

  if (!normalized) {
    return null;
  }

  const exact = classLookup.find(
    (entry) => entry.normalized === normalized || entry.compact === compact
  );

  if (exact) {
    return exact;
  }

  let best: LookupEntry | null = null;

  for (const entry of classLookup) {
    if (
      normalized.includes(entry.normalized) ||
      entry.normalized.includes(normalized) ||
      compact.includes(entry.compact) ||
      entry.compact.includes(compact)
    ) {
      if (!best || entry.normalized.length > best.normalized.length) {
        best = entry;
      }
    }
  }

  if (best) {
    return best;
  }

  const inferred = inferClassLabel(raw);

  if (inferred) {
    const normalizedInferred = normalizeForMatch(inferred);
    const compactInferred = compactForMatch(inferred);

    const inferredExisting = classLookup.find(
      (entry) =>
        entry.normalized === normalizedInferred ||
        entry.compact === compactInferred ||
        entry.normalized.startsWith(`${normalizedInferred} `) ||
        entry.compact.startsWith(compactInferred)
    );

    if (inferredExisting) {
      return inferredExisting;
    }

    return buildSyntheticClassMatch(inferred);
  }

  return null;
}

function buildTeacherLookup(teachers: TeacherLike[]) {
  return teachers
    .map((item) => ({
      original: cleanTextCell(item.name),
      normalized: normalizeForMatch(item.name),
    }))
    .filter((item) => item.original.length > 0);
}

function buildTeacherInitialsLookup(teacherLookup: { original: string; normalized: string }[]) {
  const map = new Map<string, string>();

  for (const teacher of teacherLookup) {
    const stripped = cleanTextCell(
      teacher.original.replace(/\b(?:PROF\.?|PROFESOR)\b/gi, " ")
    );

    const tokens = normalizeForMatch(stripped).split(" ").filter(Boolean);

    if (tokens.length === 0) {
      continue;
    }

    const initials = tokens.map((token) => token[0]).join("");

    if (initials.length >= 2 && !map.has(initials)) {
      map.set(initials, teacher.original);
    }

    const prefixedInitials = `P${initials}`;

    if (initials.length >= 2 && !map.has(prefixedInitials)) {
      map.set(prefixedInitials, teacher.original);
    }
  }

  return map;
}

function findTeacherMatch(raw: string, teacherLookup: { original: string; normalized: string }[]) {
  const normalized = normalizeForMatch(raw);
  let best: { original: string; normalized: string } | null = null;

  for (const teacher of teacherLookup) {
    if (!teacher.normalized) {
      continue;
    }

    if (normalized.includes(teacher.normalized)) {
      if (!best || teacher.normalized.length > best.normalized.length) {
        best = teacher;
      }
    }
  }

  return best?.original ?? null;
}

function extractRoom(raw: string) {
  const roomMatch = raw.match(/\b(?:SALA|LABORATOR|LAB\.?|CABINET|C[AB])\b[^|;]*/i);

  if (!roomMatch) {
    return "";
  }

  const normalizedRoomChunk = roomMatch[0]
    .replace(/\)\s*[A-Z]{2,8}\b.*$/i, ")")
    .replace(/\s+[A-Z]{2,8}\s*-\s*i\(.*$/i, "")
    .replace(/[,;]\s*[A-Z]{2,8}.*$/i, "")
    .replace(/\)\s*i\(.*$/i, ")");

  return cleanTextCell(normalizedRoomChunk.replace(/[),.;:\s]+$/g, ""));
}

function cleanRoomValue(raw: string) {
  const cleaned = cleanTextCell(raw);

  if (!cleaned || cleaned === "-" || cleaned === "--") {
    return "";
  }

  const extracted = extractRoom(cleaned);

  if (extracted) {
    return extracted;
  }

  return ROOM_PREFIX_REGEX.test(cleaned) ? cleaned : "";
}

function sanitizeSubject(raw: string) {
  return cleanTextCell(
    raw
      .replace(/\b(?:PROF\.?|DOAMNA|DOMNUL)\b/gi, "")
      .replace(/\s*-\s*i\([^)]*(?:\)|$)/gi, "")
      .replace(/\bi\([^)]*(?:\)|$)/gi, "")
      .replace(/[,;]?\s*(?:SALA|LABORATOR|LAB\.?|CABINET).*$/i, "")
      .replace(/\([^)]*$/g, "")
      .replace(/[|;]/g, " ")
      .trim()
  );
}

function isLikelyEmptyGridLine(line: string) {
  if (!line.includes("|")) {
    return false;
  }

  const cells = line.split("|").map((cell) => cleanTextCell(cell));

  return !cells.some((cell) => {
    if (!cell) {
      return false;
    }

    const normalized = normalizeForMatch(cell);
    return !["-", "--", "N/A", "NA", "X"].includes(normalized);
  });
}

function normalizeSubject(raw: string) {
  const cleaned = sanitizeSubject(raw)
    .replace(/[),.;:\s-]+$/g, "")
    .trim();

  if (!cleaned) {
    return "";
  }

  const normalized = normalizeForMatch(cleaned);

  if (["-", "NESPECIFICAT", "N/A", "NA"].includes(normalized)) {
    return "";
  }

  const tokenMatch = normalized.match(/\b(OP[A-Z]{2,8}|[A-Z]{2,8})\b/);

  if (!tokenMatch) {
    return cleaned;
  }

  const token = tokenMatch[1];

  if (["SALA", "LAB", "LABORATOR", "CABINET", "PROF", "PROFESOR"].includes(token)) {
    return "";
  }

  return token;
}

function extractTeacher(raw: string, teacherLookup: { original: string; normalized: string }[]) {
  const cleaned = cleanTextCell(raw);

  if (!cleaned) {
    return "";
  }

  const matchedTeacher = findTeacherMatch(cleaned, teacherLookup);

  if (matchedTeacher) {
    return matchedTeacher;
  }

  const afterLabel = cleaned.match(/\b(?:PROF\.?|PROFESOR)\b\s*(.+)$/i);

  if (!afterLabel) {
    return "";
  }

  const fallbackName = cleanTextCell(
    afterLabel[1]
      .replace(/\b(?:SALA|LABORATOR|LAB\.?|CABINET|C[AB])\b.*$/i, "")
      .replace(/[|;]/g, " ")
      .trim()
  );

  if (!fallbackName) {
    return "";
  }

  return normalizeTeacherName(fallbackName);
}

function getSubjectCodes(rawSubject: string) {
  const normalized = normalizeForMatch(rawSubject);
  const matchedTokens = normalized.match(/\b((?:OP)?[A-Z]{2,8})\b/g) ?? [];

  return Array.from(
    new Set(
      matchedTokens.map((token) => {
        if (token.startsWith("OP") && token.length > 2) {
          return token.slice(2);
        }

        return token;
      })
    )
  );
}

function inferTeacherFromSubject(subject: string, teachers: TeacherLike[]) {
  const subjectCodes = getSubjectCodes(subject);

  if (subjectCodes.length === 0) {
    return "";
  }

  const selectedTeachers: string[] = [];

  for (const code of subjectCodes) {
    const aliases = SUBJECT_KEYWORDS_BY_CODE[code] ?? [code];

    const candidates = teachers
      .filter((teacher) => {
        const normalizedSubject = normalizeForMatch(teacher.subject);

        return aliases.some((alias) => normalizedSubject.includes(normalizeForMatch(alias)));
      })
      .map((teacher) => normalizeTeacherName(teacher.name))
      .filter(Boolean)
      .sort((left, right) => left.localeCompare(right, "ro"));

    if (candidates.length > 0 && !selectedTeachers.includes(candidates[0])) {
      selectedTeachers.push(candidates[0]);
    }
  }

  return selectedTeachers.join(" / ");
}

function normalizeAndFillTeachers(rows: Omit<TimetableRow, "id">[], teachers: TeacherLike[]) {
  let inferredCount = 0;

  const normalizedRows = rows.map((row) => {
    const rawTeacher = row.teacher || "Nespecificat";
    const teacherParts = rawTeacher.split(/\s*[\/]\s*/).map(normalizeTeacherName).map(t => t || "Nespecificat");
    const subjectParts = row.subject.split(/\s*[\/]\s*/).filter(Boolean);

    let finalTeacherParts: string[] = [];

    // Case 1: Multiple parts to match (most common for split cards)
    if (teacherParts.length > 1 && subjectParts.length === teacherParts.length) {
      finalTeacherParts = teacherParts.map((tPart, idx) => {
        if (tPart === "Nespecificat") {
          const inferred = inferTeacherFromSubject(subjectParts[idx], teachers);
          if (inferred) {
            inferredCount += 1;
            return inferred;
          }
        }
        return tPart;
      });
    } 
    // Case 2: Unified "Nespecificat" for a multi-subject card
    else if (teacherParts.length === 1 && teacherParts[0] === "Nespecificat" && subjectParts.length > 1) {
      const inferred = inferTeacherFromSubject(row.subject, teachers);
      if (inferred) {
        finalTeacherParts = inferred.split(/\s*[\/]\s*/);
        inferredCount += 1;
      } else {
        finalTeacherParts = ["Nespecificat"];
      }
    }
    // Case 3: Standard single row
    else {
      let teacher = teacherParts[0];
      if (teacher === "Nespecificat") {
        const inferred = inferTeacherFromSubject(row.subject, teachers);
        if (inferred) {
          teacher = inferred;
          inferredCount += 1;
        }
      }
      finalTeacherParts = [teacher];
    }

    // Deduplicate if identical (e.g. Teacher A / Teacher A -> Teacher A)
    const uniqueParts = Array.from(new Set(finalTeacherParts));
    const teacher = uniqueParts.join(" / ");

    return {
      ...row,
      teacher,
    };
  });

  return {
    rows: normalizedRows,
    inferredCount,
  };
}

function extractSeriesCells(line: string, expectedCount: number) {
  if (!line.includes("|") || expectedCount < 2) {
    return null;
  }

  const rawCells = line.split("|").map((cell) => cleanTextCell(cell));

  while (rawCells.length > 0 && rawCells[0] === "") {
    rawCells.shift();
  }

  while (rawCells.length > 0 && rawCells[rawCells.length - 1] === "") {
    rawCells.pop();
  }

  if (rawCells.length < 2) {
    return null;
  }

  if (rawCells.length === expectedCount) {
    return rawCells;
  }

  if (rawCells.length < expectedCount) {
    return [...rawCells, ...Array.from({ length: expectedCount - rawCells.length }, () => "")];
  }

  return rawCells.slice(rawCells.length - expectedCount);
}

function fillNextEmptySlot(slots: string[], cursor: number, value: string) {
  let next = cursor;

  while (next < slots.length && cleanTextCell(slots[next] ?? "").length > 0) {
    next += 1;
  }

  if (next < slots.length) {
    slots[next] = value;
    return next + 1;
  }

  return slots.length;
}

function isLikelyRoomLine(line: string) {
  const cleaned = cleanTextCell(line);

  if (!cleaned) {
    return false;
  }

  if (isIntervalSequenceLine(cleaned)) {
    return false;
  }

  if (/\b(PROF|PROFESOR)\b/i.test(cleaned)) {
    return false;
  }

  return ROOM_PREFIX_REGEX.test(cleaned);
}

function shouldSkipLine(line: string) {
  const normalized = normalizeForMatch(line);

  if (normalized.length < 6) {
    return true;
  }

  if (isLikelyEmptyGridLine(line)) {
    return true;
  }

  if (
    /^\b(ORAR|ORARUL|CATALOG)\b/.test(normalized) ||
    /\b(SEMESTRUL|ANUL SCOLAR|SCOALA|UNITATEA DE INVATAMANT)\b/.test(normalized)
  ) {
    return true;
  }

  return false;
}

function isIntervalSequenceLine(line: string) {
  INTERVAL_RANGE_REGEX.lastIndex = 0;
  const matches = line.match(INTERVAL_RANGE_REGEX);
  return (matches?.length ?? 0) >= 2;
}

function extractIntervalsFromLine(line: string, scheduleBlocks: ScheduleBlock[]) {
  INTERVAL_RANGE_REGEX.lastIndex = 0;
  const matches = Array.from(line.matchAll(INTERVAL_RANGE_REGEX));
  return matches.map((match) => normalizeInterval(match[1], scheduleBlocks));
}

function isLikelyTeacherContinuation(line: string, classLookup: LookupEntry[]) {
  const cleaned = cleanTextCell(line);

  if (!cleaned) {
    return false;
  }

  if (isIntervalSequenceLine(cleaned)) {
    return false;
  }

  if (parseDay(cleaned) || findClassMatch(cleaned, classLookup)) {
    return false;
  }

  if (/\b(SALA|LABORATOR|CABINET|ORA|PROF|PROFESOR)\b/i.test(cleaned)) {
    return false;
  }

  if (/\d/.test(cleaned)) {
    return false;
  }

  return /^[A-Za-z\u0102\u00C2\u00CE\u0218\u021A\u0103\u00E2\u00EE\u0219\u021B .'-]{2,80}$/.test(cleaned);
}

function isLikelySubjectLine(line: string, classLookup: LookupEntry[]) {
  const cleaned = cleanTextCell(line);

  if (!cleaned) {
    return false;
  }

  if (isIntervalSequenceLine(cleaned)) {
    return false;
  }

  if (parseDay(cleaned) || findClassMatch(cleaned, classLookup)) {
    return false;
  }

  const normalized = normalizeForMatch(cleaned);

  if (/\b(SALA|LABORATOR|CABINET|PROF|PROFESOR)\b/.test(normalized)) {
    return false;
  }

  if (cleaned.includes("-")) {
    return true;
  }

  if (/\([^)]+\)/.test(cleaned)) {
    return true;
  }

  if (/^[A-Z\u0102\u00C2\u00CE\u0218\u021A]{2,}(?:\s+[A-Z\u0102\u00C2\u00CE\u0218\u021A]{2,})*$/.test(cleaned)) {
    return true;
  }

  return /[A-Za-z\u0102\u00C2\u00CE\u0218\u021A\u0103\u00E2\u00EE\u0219\u021B]/.test(cleaned) && !/\d/.test(cleaned);
}

interface IntervalBlockParseResult {
  rows: Omit<TimetableRow, "id">[];
  consumedLines: number;
}

function findNearbyContext(
  lines: string[],
  startIndex: number,
  classLookup: LookupEntry[],
  lookWindow = 40
) {
  let classMatch: LookupEntry | null = null;
  let day: TimetableDay | null = null;

  for (let offset = 1; offset <= lookWindow; offset += 1) {
    const backwardIndex = startIndex - offset;
    const forwardIndex = startIndex + offset;

    if (backwardIndex >= 0) {
      const line = lines[backwardIndex] ?? "";

      if (!classMatch) {
        classMatch = findClassMatch(line, classLookup);
      }

      if (!day) {
        day = parseDay(line);
      }
    }

    if (forwardIndex < lines.length) {
      const line = lines[forwardIndex] ?? "";

      if (!classMatch) {
        classMatch = findClassMatch(line, classLookup);
      }

      if (!day) {
        day = parseDay(line);
      }
    }

    if (classMatch && day) {
      break;
    }
  }

  return { classMatch, day };
}

function parseRowsFromIntervalBlock(
  lines: string[],
  startIndex: number,
  initialClass: LookupEntry | null,
  initialDay: TimetableDay | null,
  classLookup: LookupEntry[],
  scheduleBlocks: ScheduleBlock[],
  teacherLookup: { original: string; normalized: string }[]
): IntervalBlockParseResult | null {
  const intervalLine = lines[startIndex] ?? "";
  const intervals = extractIntervalsFromLine(intervalLine, scheduleBlocks);

  if (intervals.length < 2) {
    return null;
  }

  let classMatch = initialClass ?? findClassMatch(intervalLine, classLookup);
  let day = initialDay ?? parseDay(intervalLine);

  if (!classMatch || !day) {
    const nearby = findNearbyContext(lines, startIndex, classLookup, 60);

    if (!classMatch) {
      classMatch = nearby.classMatch;
    }

    if (!day) {
      day = nearby.day;
    }
  }

  classMatch ??= buildSyntheticClassMatch("Clasa nespecificata");
  day ??= initialDay ?? "Luni";

  const subjectSlots = Array.from({ length: intervals.length }, () => "");
  const teacherSlots = Array.from({ length: intervals.length }, () => "");
  const roomSlots = Array.from({ length: intervals.length }, () => "");
  let subjectCursor = 0;
  let teacherCursor = 0;
  let roomCursor = 0;

  const scanLimit = Math.min(lines.length, startIndex + 48);
  let index = startIndex + 1;

  while (index < scanLimit) {
    const line = cleanTextCell(lines[index] ?? "");

    if (!line) {
      index += 1;
      continue;
    }

    if (isIntervalSequenceLine(line)) {
      break;
    }

    const foundClass = findClassMatch(line, classLookup);
    const foundDay = parseDay(line);

    if (!classMatch && foundClass) {
      classMatch = foundClass;
      index += 1;
      continue;
    }

    if (!day && foundDay) {
      day = foundDay;
      index += 1;
      continue;
    }

    if (
      classMatch &&
      foundClass &&
      foundClass.id !== classMatch.id &&
      subjectSlots.some((slot) => slot.length > 0)
    ) {
      break;
    }

    if (
      day &&
      foundDay &&
      foundDay !== day &&
      subjectSlots.some((slot) => slot.length > 0)
    ) {
      break;
    }

    if (/\b(PROF|PROFESOR)\b/i.test(line)) {
      const series = extractSeriesCells(line, intervals.length);

      if (series) {
        for (let slotIndex = 0; slotIndex < intervals.length; slotIndex += 1) {
          const teacherCell = extractTeacher(series[slotIndex] ?? "", teacherLookup);

          if (teacherCell) {
            teacherSlots[slotIndex] = teacherCell;
          }
        }

        index += 1;
        continue;
      }

      let teacher = line;
      let joinIndex = index + 1;

      while (joinIndex < scanLimit && isLikelyTeacherContinuation(lines[joinIndex] ?? "", classLookup)) {
        teacher = `${teacher} ${cleanTextCell(lines[joinIndex] ?? "")}`;
        joinIndex += 1;
      }

      const normalizedTeacher = extractTeacher(teacher, teacherLookup);

      if (normalizedTeacher) {
        teacherCursor = fillNextEmptySlot(teacherSlots, teacherCursor, normalizedTeacher);
      }

      index = joinIndex;
      continue;
    }

    if (isLikelyRoomLine(line)) {
      const series = extractSeriesCells(line, intervals.length);

      if (series) {
        for (let slotIndex = 0; slotIndex < intervals.length; slotIndex += 1) {
          const roomCell = cleanRoomValue(series[slotIndex] ?? "");

          if (roomCell) {
            roomSlots[slotIndex] = roomCell;
          }
        }

        index += 1;
        continue;
      }

      const roomValue = cleanRoomValue(line);

      if (roomValue) {
        roomCursor = fillNextEmptySlot(roomSlots, roomCursor, roomValue);
      }

      index += 1;
      continue;
    }

    if (isLikelySubjectLine(line, classLookup)) {
      const series = extractSeriesCells(line, intervals.length);

      if (series) {
        for (let slotIndex = 0; slotIndex < intervals.length; slotIndex += 1) {
          const subjectCell = normalizeSubject(series[slotIndex] ?? "");

          if (subjectCell) {
            subjectSlots[slotIndex] = subjectCell;
          }
        }

        index += 1;
        continue;
      }

      const subject = normalizeSubject(line);

      if (subject.length > 0) {
        subjectCursor = fillNextEmptySlot(subjectSlots, subjectCursor, subject);
      }

      index += 1;
      continue;
    }

    index += 1;
  }

  const rows: Omit<TimetableRow, "id">[] = [];

  for (let rowIndex = 0; rowIndex < intervals.length; rowIndex += 1) {
    const subject = normalizeSubject(subjectSlots[rowIndex] ?? "");

    // Empty slot in source table means no class for that interval.
    if (!subject) {
      continue;
    }

    const teacher = cleanTextCell(
      teacherSlots[rowIndex] || findTeacherMatch(subject, teacherLookup) || "Nespecificat"
    );
    const room = cleanRoomValue(roomSlots[rowIndex] ?? "");

    rows.push({
      classId: classMatch.id,
      className: classMatch.name,
      day,
      interval: intervals[rowIndex],
      subject: subject || "Nespecificat",
      teacher,
      room,
    });
  }

  if (rows.length === 0) {
    return null;
  }

  return {
    rows,
    consumedLines: Math.max(1, index - startIndex),
  };
}

function isMeaningfulTableCell(value: string) {
  const cleaned = cleanTextCell(value);

  if (cleaned.length === 0) {
    return false;
  }

  const normalized = normalizeForMatch(cleaned);
  return !["-", "--", "N/A", "NA", "X"].includes(normalized);
}

function resolveTeacherFromInitials(
  raw: string,
  teacherInitialsLookup: Map<string, string>
) {
  const initialsMatch = raw.match(/\b([A-Z](?:\s*\.?\s*[A-Z]){1,4})\b/i);

  if (!initialsMatch) {
    return null;
  }

  const normalizedInitials = initialsMatch[1].toUpperCase().replace(/[^A-Z]/g, "");

  if (!normalizedInitials) {
    return null;
  }

  const directMatch = teacherInitialsLookup.get(normalizedInitials);

  if (directMatch) {
    return directMatch;
  }

  if (normalizedInitials.startsWith("P")) {
    return teacherInitialsLookup.get(normalizedInitials.slice(1)) ?? null;
  }

  return teacherInitialsLookup.get(`P${normalizedInitials}`) ?? null;
}

interface SplitCellEntry {
  subject: string;
  details: string;
}

function extractSplitCellEntries(rawCell: string) {
  const cleaned = cleanTextCell(rawCell);
  const entries: SplitCellEntry[] = [];

  // Strategy 1: Traditional subgroups like FRA - i(...)
  const subgroupRegex = /\b(OP?[A-Z]{2,8})\s*-\s*i\(([^)]*)\)?/gi;
  for (const match of cleaned.matchAll(subgroupRegex)) {
    entries.push({
      subject: cleanTextCell(match[1] ?? ""),
      details: cleanTextCell(match[2] ?? ""),
    });
  }
  if (entries.length >= 2) return entries;

  // Strategy 2: Component-wise slashes (e.g. FRA / GER teacher1 / teacher2 room1 / room2)
  const subjectTokens = cleaned.match(/\b(?:OP)?[A-Z]{2,8}\b/g) ?? [];
  const uniqueSubjects = Array.from(new Set(subjectTokens)).filter(s => 
    !["SALA", "LAB", "PROF", "PROFESOR"].includes(s.toUpperCase())
  );

  if (uniqueSubjects.length >= 2) {
    // If we have multiple subjects, the details are usually spread across the cell segments
    const segments = cleaned.split(/\s*[\/]\s*/).map(cleanTextCell).filter(Boolean);
    
    // If segment count matches or is multiple of subject count, we can distribute them
    const result: SplitCellEntry[] = [];
    for (let i = 0; i < uniqueSubjects.length; i++) {
      const subject = uniqueSubjects[i];
      // Collect segments that relate to this "index"
      // e.g. Subject at index 0, Teacher part at index 2, Room part at index 4 etc.
      const multiplier = Math.floor(segments.length / uniqueSubjects.length);
      const detailsParts: string[] = [];
      for (let m = 0; m < multiplier; m++) {
        const segIndex = i + (m * uniqueSubjects.length);
        const seg = segments[segIndex];
        // If the segment is not the subject itself, add to details
        if (seg && normalizeForMatch(seg) !== normalizeForMatch(subject)) {
          detailsParts.push(seg);
        }
      }
      result.push({
        subject,
        details: detailsParts.join(" "),
      });
    }
    if (result.length >= 2) return result;
  }

  // Strategy 3: Parenthesized subgroups like FRA (details)
  const fallbackEntries: SplitCellEntry[] = [];
  const parenthesizedRegex = /\b(OP?[A-Z]{2,8})\s*\(([^)]*)\)/gi;
  for (const match of cleaned.matchAll(parenthesizedRegex)) {
    fallbackEntries.push({
      subject: cleanTextCell(match[1] ?? ""),
      details: cleanTextCell(match[2] ?? ""),
    });
  }

  return fallbackEntries.length >= 2 ? fallbackEntries : [];
}

function parseCellPayloads(
  rawCell: string,
  teacherLookup: { original: string; normalized: string }[],
  teacherInitialsLookup: Map<string, string>
) {
  const cleaned = cleanTextCell(rawCell);
  if (!cleaned) {
    return [];
  }

  const splitEntries = extractSplitCellEntries(cleaned);

  if (splitEntries.length >= 2) {
    const splitPayloads = splitEntries
      .map((entry) => {
        const subject = normalizeSubject(entry.subject);

        if (!subject) {
          return null;
        }

        const teacher =
          resolveTeacherFromInitials(entry.details, teacherInitialsLookup) ||
          extractTeacher(entry.details, teacherLookup) ||
          "Nespecificat";

        const room = cleanRoomValue(entry.details);

        return {
          subject,
          teacher,
          room: room || cleanRoomValue(entry.subject),
        };
      })
      .filter((payload): payload is { subject: string; teacher: string; room: string } => payload !== null);

    if (splitPayloads.length > 0) {
      if (splitPayloads.length === 1) {
        return splitPayloads;
      }

      // Merge multiple payloads into one single unified row
      const mergedSubject = splitPayloads.map(p => p.subject).join(" / ");
      
      const teacherSet = new Set(splitPayloads.map(p => p.teacher));
      const mergedTeacher = Array.from(teacherSet).join(" / ");
      
      const roomSet = new Set(splitPayloads.map(p => p.room).filter(Boolean));
      const mergedRoom = Array.from(roomSet).join(" / ");

      return [{
        subject: mergedSubject,
        teacher: mergedTeacher,
        room: mergedRoom
      }];
    }
  }

  const teacher = extractTeacher(cleaned, teacherLookup) || "Nespecificat";
  const room = cleanRoomValue(cleaned);

  let subjectCandidate = cleaned;

  if (teacher !== "Nespecificat") {
    subjectCandidate = cleanTextCell(
      subjectCandidate.replace(new RegExp(escapeRegExp(teacher), "i"), " ")
    );
  }

  if (room) {
    subjectCandidate = cleanTextCell(
      subjectCandidate.replace(new RegExp(escapeRegExp(room), "i"), " ")
    );
  }

  const subject = normalizeSubject(subjectCandidate);

  if (!subject) {
    return [];
  }

  return [
    {
      subject,
      teacher,
      room,
    },
  ];
}

function isLikelyClassHeaderLine(line: string) {
  const cleaned = cleanTextCell(line).toUpperCase();

  return (
    /^(?:IX|X|XI|XII|9|10|11|12)\s*[A-Z]$/.test(cleaned) ||
    /^PL\s+[A-Z]{2,5}\s+[IVX]{1,4}$/.test(cleaned)
  );
}

function isLikelyPageFooterLine(line: string) {
  const cleaned = cleanTextCell(line);

  return /generator-orare\.ro/i.test(cleaned) || /^--\s*\d+\s+of\s+\d+\s*--$/i.test(cleaned);
}

function isLikelyDayMarkerLine(line: string) {
  const cleaned = cleanTextCell(line);

  if (!cleaned || cleaned.length > 12 || /\d/.test(cleaned)) {
    return false;
  }

  return parseDay(cleaned) !== null;
}

function extractLeadingHourIndex(line: string) {
  const cleaned = cleanTextCell(line);
  const match = cleaned.match(/^(?:ORA\s*)?(\d{1,2})\s*(?:[).:-]\s*)?(.+)$/i);

  if (!match) {
    return {
      hourIndex: null,
      lineWithoutHour: cleaned,
    };
  }

  const hourIndex = Number.parseInt(match[1], 10);
  const lineWithoutHour = cleanTextCell(match[2] ?? "");

  if (!Number.isFinite(hourIndex) || hourIndex < 1 || hourIndex > 20 || !lineWithoutHour) {
    return {
      hourIndex: null,
      lineWithoutHour: cleaned,
    };
  }

  // Avoid interpreting clock prefixes such as 13:00 as lesson indexes.
  if (/^\d{1,2}[:.,]\d{2}\b/.test(lineWithoutHour)) {
    return {
      hourIndex: null,
      lineWithoutHour: cleaned,
    };
  }

  return {
    hourIndex,
    lineWithoutHour,
  };
}

function isLikelySubjectCodeLine(line: string) {
  const cleaned = cleanTextCell(line);

  if (!cleaned) {
    return false;
  }

  if (
    /\b(PROF|PROFESOR)\b/i.test(cleaned) ||
    isLikelyRoomLine(cleaned) ||
    isLikelyDayMarkerLine(cleaned) ||
    isLikelyPageFooterLine(cleaned) ||
    isIntervalSequenceLine(cleaned)
  ) {
    return false;
  }

  const { lineWithoutHour } = extractLeadingHourIndex(cleaned);

  // Allow optional leading hour index: "1 MAT" or "2 FRA - i(...)"
  return /^(?:-\s*i\(|(?:OP)?[A-Z\u0102\u00C2\u00CE\u0218\u021A]{2,10}(?:\b|\s*\())/u.test(
    lineWithoutHour
  );
}

interface DaySlotPayload {
  subject: string;
  teacher: string;
  room: string;
}

interface DaySlotParseResult {
  payloads: DaySlotPayload[];
  nextIndex: number;
  hourIndex: number | null;
}

function parseDaySlotFromLines(
  lines: string[],
  startIndex: number,
  classLookup: LookupEntry[],
  teacherLookup: { original: string; normalized: string }[],
  teacherInitialsLookup: Map<string, string>
): DaySlotParseResult | null {
  let index = startIndex;
  const parts: string[] = [];
  let firstLine = cleanTextCell(lines[index] ?? "");

  if (!isLikelySubjectCodeLine(firstLine)) {
    return null;
  }

  // Extract explicit hour index if present (e.g. "2 MAT", "2. MAT", "Ora 2 MAT").
  const extractedHour = extractLeadingHourIndex(firstLine);
  const hourIndex = extractedHour.hourIndex;
  firstLine = extractedHour.lineWithoutHour;

  if (/-\s*i\(/i.test(firstLine)) {
    while (index < lines.length) {
      let subgroupLine = cleanTextCell(lines[index] ?? "");

      if (index === startIndex) {
        subgroupLine = extractLeadingHourIndex(subgroupLine).lineWithoutHour;
      }

      if (!/-\s*i\(/i.test(subgroupLine)) {
        break;
      }

      index += 1;

      while (index < lines.length) {
        const next = cleanTextCell(lines[index] ?? "");

        if (!next) {
          index += 1;
          continue;
        }

        const openParens = (subgroupLine.match(/\(/g) ?? []).length;
        const closedParens = (subgroupLine.match(/\)/g) ?? []).length;

        if (openParens <= closedParens) {
          break;
        }

        if (
          isLikelyDayMarkerLine(next) ||
          isLikelyPageFooterLine(next) ||
          isLikelyClassHeaderLine(next) ||
          isLikelySubjectCodeLine(next)
        ) {
          break;
        }

        subgroupLine = `${subgroupLine} ${next}`;
        index += 1;
      }

      parts.push(subgroupLine);

      const nextLine = extractLeadingHourIndex(cleanTextCell(lines[index] ?? "")).lineWithoutHour;

      if (!/-\s*i\(/i.test(nextLine)) {
        break;
      }
    }

    return {
      payloads: parseCellPayloads(parts.join("\n"), teacherLookup, teacherInitialsLookup),
      nextIndex: index,
      hourIndex,
    };
  }

  parts.push(firstLine);
  index += 1;

  while (index < lines.length) {
    const next = cleanTextCell(lines[index] ?? "");

    if (!next || !isLikelySubjectCodeLine(next) || /\b(PROF|PROFESOR)\b/i.test(next)) {
      break;
    }

    const firstHasDetails = /-\s*i\(/i.test(parts[0] ?? "") || /\(/.test(parts[0] ?? "");
    const nextHasDetails = /-\s*i\(/i.test(next) || /\(/.test(next);

    if (!firstHasDetails || !nextHasDetails) {
      break;
    }

    parts.push(next);
    index += 1;
  }

  if (/\b(PROF|PROFESOR)\b/i.test(cleanTextCell(lines[index] ?? ""))) {
    let teacherLine = cleanTextCell(lines[index] ?? "");
    index += 1;

    while (index < lines.length) {
      const next = cleanTextCell(lines[index] ?? "");

      if (!next) {
        index += 1;
        continue;
      }

      if (
        isLikelyRoomLine(next) ||
        isLikelyDayMarkerLine(next) ||
        isLikelyPageFooterLine(next) ||
        isLikelyClassHeaderLine(next) ||
        isLikelySubjectCodeLine(next)
      ) {
        break;
      }

      if (!isLikelyTeacherContinuation(next, classLookup)) {
        break;
      }

      teacherLine = `${teacherLine} ${next}`;
      index += 1;
    }

    parts.push(teacherLine);
  }

  if (isLikelyRoomLine(cleanTextCell(lines[index] ?? ""))) {
    let roomLine = cleanTextCell(lines[index] ?? "");
    index += 1;

    while (index < lines.length) {
      const next = cleanTextCell(lines[index] ?? "");

      if (!next) {
        index += 1;
        continue;
      }

      if (
        isLikelyDayMarkerLine(next) ||
        isLikelyPageFooterLine(next) ||
        isLikelyClassHeaderLine(next) ||
        isLikelySubjectCodeLine(next) ||
        /\b(PROF|PROFESOR)\b/i.test(next)
      ) {
        break;
      }

      roomLine = `${roomLine} ${next}`;
      index += 1;
    }

    parts.push(roomLine);
  }

  const payloads = parseCellPayloads(parts.join("\n"), teacherLookup, teacherInitialsLookup);

  if (payloads.length > 0) {
    return {
      payloads,
      nextIndex: index,
      hourIndex,
    };
  }

  const fallbackSubject = normalizeSubject(parts[0] ?? "");

  if (!fallbackSubject) {
    return null;
  }

  return {
    payloads: [
      {
        subject: fallbackSubject,
        teacher: "Nespecificat",
        room: "",
      },
    ],
    nextIndex: index,
    hourIndex,
  };
}

function parseRowsFromClassPageText(
  pageText: string,
  classLookup: LookupEntry[],
  scheduleBlocks: ScheduleBlock[],
  teacherLookup: { original: string; normalized: string }[],
  teacherInitialsLookup: Map<string, string>
) {
  const rows: Omit<TimetableRow, "id">[] = [];

  const lines = pageText
    .replace(/\r/g, "\n")
    .split(/\n+/)
    .map((line) => cleanTextCell(line))
    .filter(Boolean);

  if (lines.length < 6) {
    return rows;
  }

  const classLineIndex = lines.findIndex((line, index) => index < 6 && isLikelyClassHeaderLine(line));
  const intervalLineIndex = lines.findIndex(
    (line, index) => index > classLineIndex && index < classLineIndex + 8 && extractIntervalsFromLine(line, scheduleBlocks).length >= 2
  );

  if (classLineIndex < 0 || intervalLineIndex < 0) {
    return rows;
  }

  const classLine = lines[classLineIndex] ?? "";
  const classMatch = findClassMatch(classLine, classLookup) ?? buildSyntheticClassMatch(classLine);
  const intervals = extractIntervalsFromLine(lines[intervalLineIndex] ?? "", scheduleBlocks);

  if (intervals.length < 2) {
    return rows;
  }

  let index = intervalLineIndex + 1;

  while (index < lines.length) {
    const line = cleanTextCell(lines[index] ?? "");

    if (!line) {
      index += 1;
      continue;
    }

    if (isLikelyPageFooterLine(line)) {
      break;
    }

    if (!isLikelyDayMarkerLine(line)) {
      index += 1;
      continue;
    }

    const day = parseDay(line);

    if (!day) {
      index += 1;
      continue;
    }

    index += 1;

    const daySlots: DaySlotParseResult[] = [];

    while (index < lines.length) {
      const nextLine = cleanTextCell(lines[index] ?? "");

      if (!nextLine) {
        index += 1;
        continue;
      }

      if (
        isLikelyDayMarkerLine(nextLine) ||
        isLikelyPageFooterLine(nextLine) ||
        isLikelyClassHeaderLine(nextLine) ||
        extractIntervalsFromLine(nextLine, scheduleBlocks).length >= 2
      ) {
        break;
      }

      const parsedSlot = parseDaySlotFromLines(
        lines,
        index,
        classLookup,
        teacherLookup,
        teacherInitialsLookup
      );

      if (!parsedSlot) {
        index += 1;
        continue;
      }

      daySlots.push(parsedSlot);
      index = parsedSlot.nextIndex;
    }

    let sequentialIndex: number | null = null;

    for (let slotIndex = 0; slotIndex < daySlots.length; slotIndex += 1) {
      const slot = daySlots[slotIndex];
      const explicitHourIndex =
        typeof slot.hourIndex === "number" && Number.isFinite(slot.hourIndex) && slot.hourIndex >= 1
          ? slot.hourIndex
          : null;

      let targetSlotIndex = 0;

      if (explicitHourIndex !== null) {
        targetSlotIndex = explicitHourIndex - 1;
        sequentialIndex = targetSlotIndex;
      } else if (sequentialIndex !== null) {
        sequentialIndex += 1;
        targetSlotIndex = sequentialIndex;
      } else {
        // In class-page text extraction, empty leading cells are usually omitted.
        // Right-align by default, then adjust only if explicit indices are discovered.
        let inferredStartIndex = Math.max(0, intervals.length - daySlots.length);

        for (let lookAhead = slotIndex + 1; lookAhead < daySlots.length; lookAhead += 1) {
          const nextExplicitHour = daySlots[lookAhead].hourIndex;

          if (
            typeof nextExplicitHour === "number" &&
            Number.isFinite(nextExplicitHour) &&
            nextExplicitHour >= 1
          ) {
            const distance = lookAhead - slotIndex;
            inferredStartIndex = Math.max(0, nextExplicitHour - 1 - distance);
            break;
          }
        }

        targetSlotIndex = inferredStartIndex;
        sequentialIndex = targetSlotIndex;
      }

      const interval = intervals[targetSlotIndex];

      if (!interval) {
        continue;
      }

      for (const payload of slot.payloads ?? []) {
        rows.push({
          classId: classMatch.id,
          className: classMatch.name,
          day,
          interval,
          subject: payload.subject,
          teacher: payload.teacher,
          room: payload.room,
        });
      }
    }
  }

  return rows;
}

function detectDayColumns(row: string[]) {
  const used = new Set<TimetableDay>();
  const columns: Array<{ index: number; day: TimetableDay }> = [];

  for (const [index, cell] of row.entries()) {
    const day = parseDay(cell);

    if (!day || used.has(day)) {
      continue;
    }

    used.add(day);
    columns.push({ index, day });
  }

  return columns;
}

function findClassFromTableRows(rows: string[][], classLookup: LookupEntry[]) {
  for (const row of rows) {
    for (const cell of row) {
      const match = findClassMatch(cell, classLookup);

      if (match) {
        return match;
      }
    }
  }

  return null;
}

function parseRowsFromTableGrid(
  table: string[][],
  classLookup: LookupEntry[],
  scheduleBlocks: ScheduleBlock[],
  teacherLookup: { original: string; normalized: string }[],
  teacherInitialsLookup: Map<string, string>
) {
  const rows: Omit<TimetableRow, "id">[] = [];

  const cleanedTable = table
    .map((row) => row.map((cell) => cleanTextCell(cell)))
    .filter((row) => row.some((cell) => cell.length > 0));

  if (cleanedTable.length < 3) {
    return rows;
  }

  for (let headerIndex = 0; headerIndex < Math.min(cleanedTable.length, 5); headerIndex += 1) {
    const headerRow = cleanedTable[headerIndex];
    const dayColumns = detectDayColumns(headerRow);

    if (dayColumns.length < 2) {
      continue;
    }

    const dayColumnIndexes = new Set(dayColumns.map((item) => item.index));
    const intervalHeaderIndex = headerRow.findIndex((cell) =>
      /\b(ORA|INTERVAL|TIME|HOUR)\b/i.test(cell)
    );

    const intervalColumnIndex =
      intervalHeaderIndex >= 0
        ? intervalHeaderIndex
        : headerRow.findIndex((_, index) => !dayColumnIndexes.has(index));

    const tableContextRows = cleanedTable.slice(0, Math.min(headerIndex + 2, cleanedTable.length));
    const classContext = findClassFromTableRows(tableContextRows, classLookup);

    for (let rowIndex = headerIndex + 1; rowIndex < cleanedTable.length; rowIndex += 1) {
      const row = cleanedTable[rowIndex];

      const rowClassMatch =
        findClassMatch(row[0] ?? "", classLookup) ??
        findClassFromTableRows([row], classLookup) ??
        classContext;

      if (!rowClassMatch) {
        continue;
      }

      const intervalSource =
        intervalColumnIndex >= 0
          ? row[intervalColumnIndex] ?? ""
          : row[0] ?? String(rowIndex - headerIndex);

      const interval = normalizeInterval(intervalSource, scheduleBlocks);

      for (const dayColumn of dayColumns) {
        const cellValue = row[dayColumn.index] ?? "";

        if (!isMeaningfulTableCell(cellValue)) {
          continue;
        }

        const payloads = parseCellPayloads(cellValue, teacherLookup, teacherInitialsLookup);

        if (payloads.length === 0) {
          continue;
        }

        for (const payload of payloads) {
          rows.push({
            classId: rowClassMatch.id,
            className: rowClassMatch.name,
            day: dayColumn.day,
            interval,
            subject: payload.subject,
            teacher: payload.teacher,
            room: payload.room,
          });
        }
      }
    }
  }

  return rows;
}

function isIntervalToken(cell: string, scheduleBlocks: ScheduleBlock[]) {
  const normalized = normalizeInterval(cell, scheduleBlocks);
  return /^\d{2}:\d{2}\s*-\s*\d{2}:\d{2}$/.test(normalized);
}

function detectIntervalColumns(
  row: string[],
  scheduleBlocks: ScheduleBlock[]
): Array<{ index: number; interval: string }> {
  const result: Array<{ index: number; interval: string }> = [];

  for (const [index, cell] of row.entries()) {
    const cleaned = cleanTextCell(cell);

    if (!cleaned || !isIntervalToken(cleaned, scheduleBlocks)) {
      continue;
    }

    result.push({
      index,
      interval: normalizeInterval(cleaned, scheduleBlocks),
    });
  }

  return result;
}

function detectDayForRow(row: string[]) {
  for (let index = 0; index < Math.min(row.length, 4); index += 1) {
    const value = cleanTextCell(row[index] ?? "");

    if (!value) {
      continue;
    }

    const day = parseDay(value);

    if (day) {
      return { day, index };
    }
  }

  return null;
}

function parseRowsFromClassPageGrid(
  table: string[][],
  classLookup: LookupEntry[],
  scheduleBlocks: ScheduleBlock[],
  teacherLookup: { original: string; normalized: string }[],
  teacherInitialsLookup: Map<string, string>
) {
  const rows: Omit<TimetableRow, "id">[] = [];

  const cleanedTable = table
    .map((row) => row.map((cell) => cleanTextCell(cell)))
    .filter((row) => row.some((cell) => cell.length > 0));

  if (cleanedTable.length < 3) {
    return rows;
  }

  const classMatch =
    findClassFromTableRows(cleanedTable.slice(0, Math.min(cleanedTable.length, 6)), classLookup) ??
    findClassFromTableRows(cleanedTable, classLookup) ??
    buildSyntheticClassMatch("Clasa nespecificata");

  let bestHeaderIndex = -1;
  let bestHeaderIntervals: Array<{ index: number; interval: string }> = [];

  for (let rowIndex = 0; rowIndex < Math.min(cleanedTable.length, 8); rowIndex += 1) {
    const row = cleanedTable[rowIndex];
    const intervals = detectIntervalColumns(row, scheduleBlocks);

    if (intervals.length > bestHeaderIntervals.length) {
      bestHeaderIntervals = intervals;
      bestHeaderIndex = rowIndex;
    }
  }

  if (bestHeaderIntervals.length < 2 || bestHeaderIndex < 0) {
    return rows;
  }

  const intervalByColumn = new Map<number, string>();

  for (const intervalColumn of bestHeaderIntervals) {
    intervalByColumn.set(intervalColumn.index, intervalColumn.interval);
  }

  const intervalColumns = Array.from(intervalByColumn.entries()).sort((left, right) => left[0] - right[0]);

  let currentDay: TimetableDay | null = null;
  const currentCellBuffers = new Map<number, string>();

  const flushCurrentDay = () => {
    if (!currentDay) {
      currentCellBuffers.clear();
      return;
    }

    for (const [columnIndex, interval] of intervalColumns) {
      const cellValue = cleanTextCell(currentCellBuffers.get(columnIndex) ?? "");

      if (!isMeaningfulTableCell(cellValue)) {
        continue;
      }

      const payloads = parseCellPayloads(cellValue, teacherLookup, teacherInitialsLookup);

      for (const payload of payloads) {
        rows.push({
          classId: classMatch.id,
          className: classMatch.name,
          day: currentDay,
          interval,
          subject: payload.subject,
          teacher: payload.teacher,
          room: payload.room,
        });
      }
    }

    currentCellBuffers.clear();
  };

  for (let rowIndex = bestHeaderIndex + 1; rowIndex < cleanedTable.length; rowIndex += 1) {
    const row = cleanedTable[rowIndex];
    const dayMatch = detectDayForRow(row);

    if (dayMatch && currentDay && dayMatch.day !== currentDay) {
      flushCurrentDay();
    }

    if (dayMatch) {
      currentDay = dayMatch.day;
    }

    if (!currentDay) {
      continue;
    }

    for (const [columnIndex] of intervalColumns) {
      const piece = cleanTextCell(row[columnIndex] ?? "");

      if (!piece) {
        continue;
      }

      const existing = currentCellBuffers.get(columnIndex);

      if (!existing) {
        currentCellBuffers.set(columnIndex, piece);
        continue;
      }

      if (!existing.includes(piece)) {
        currentCellBuffers.set(columnIndex, `${existing}\n${piece}`);
      }
    }
  }

  flushCurrentDay();

  return rows;
}

function parseRowsFromTableLines(
  table: string[][],
  classLookup: LookupEntry[],
  scheduleBlocks: ScheduleBlock[],
  teacherLookup: { original: string; normalized: string }[]
) {
  const rows: Omit<TimetableRow, "id">[] = [];
  const skipped: string[] = [];

  for (const row of table) {
    const tokens = row.map((cell) => cleanTextCell(cell)).filter(Boolean);

    if (tokens.length < 3) {
      continue;
    }

    const asLine = tokens.join(" | ");

    if (shouldSkipLine(asLine)) {
      continue;
    }

    const parsed =
      parseDelimitedRow(asLine, classLookup, scheduleBlocks, teacherLookup) ??
      parseFreeTextRow(asLine, classLookup, scheduleBlocks, teacherLookup);

    if (parsed) {
      rows.push(parsed);
      continue;
    }

    if (skipped.length < 20) {
      skipped.push(asLine);
    }
  }

  return { rows, skipped };
}

function parseDelimitedRow(
  line: string,
  classLookup: LookupEntry[],
  scheduleBlocks: ScheduleBlock[],
  teacherLookup: { original: string; normalized: string }[]
) {
  const tokens = splitDelimitedLine(line);

  if (tokens.length < 5) {
    return null;
  }

  const [classToken, dayToken, intervalToken, ...remaining] = tokens;

  if (remaining.length < 2) {
    return null;
  }

  const classMatch = findClassMatch(classToken, classLookup);
  const day = parseDay(dayToken);

  if (!classMatch || !day) {
    return null;
  }

  const subject = normalizeSubject(remaining[0] ?? "");

  if (!subject) {
    return null;
  }

  let teacher = cleanTextCell(remaining[1] ?? "");
  if (!teacher) {
    teacher = findTeacherMatch(line, teacherLookup) ?? "Nespecificat";
  }

  const room = cleanRoomValue(remaining.slice(2).join(" "));

  return {
    classId: classMatch.id,
    className: classMatch.name,
    day,
    interval: normalizeInterval(intervalToken, scheduleBlocks),
    subject,
    teacher,
    room,
  };
}

function parseFreeTextRow(
  line: string,
  classLookup: LookupEntry[],
  scheduleBlocks: ScheduleBlock[],
  teacherLookup: { original: string; normalized: string }[]
) {
  const classMatch = findClassMatch(line, classLookup);
  const day = parseDay(line);

  if (!classMatch || !day) {
    return null;
  }

  const intervalSource = line.match(/(\d{1,2}[:.](?:\d{2})\s*-\s*\d{1,2}[:.](?:\d{2})|ORA\s*\d{1,2})/i);

  if (!intervalSource) {
    return null;
  }

  let remainder = line;

  remainder = remainder.replace(new RegExp(escapeRegExp(classMatch.name), "i"), " ");
  remainder = remainder.replace(DAY_REGEX, " ");
  remainder = remainder.replace(intervalSource[0], " ");

  const teacher = extractTeacher(remainder, teacherLookup) || "Nespecificat";
  if (teacher !== "Nespecificat") {
    remainder = remainder.replace(new RegExp(escapeRegExp(teacher), "i"), " ");
  }

  const room = cleanRoomValue(remainder);
  if (room) {
    remainder = remainder.replace(new RegExp(escapeRegExp(room), "i"), " ");
  }

  const subject = normalizeSubject(remainder);

  if (!subject) {
    return null;
  }

  return {
    classId: classMatch.id,
    className: classMatch.name,
    day,
    interval: normalizeInterval(intervalSource[0], scheduleBlocks),
    subject,
    teacher,
    room,
  };
}

function deduplicateRows(rows: Omit<TimetableRow, "id">[]) {
  const seen = new Set<string>();
  const unique: Omit<TimetableRow, "id">[] = [];

  for (const row of rows) {
    const key = [
      row.classId,
      row.day,
      normalizeForMatch(row.interval),
      normalizeForMatch(row.subject),
      normalizeForMatch(row.teacher),
      normalizeForMatch(row.room ?? ""),
    ].join("|");

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    unique.push(row);
  }

  return unique;
}

function sortRows(rows: Omit<TimetableRow, "id">[], scheduleBlocks: ScheduleBlock[]) {
  const dayOrder: Record<TimetableDay, number> = {
    Luni: 1,
    Marti: 2,
    Miercuri: 3,
    Joi: 4,
    Vineri: 5,
  };

  const intervalOrder = new Map<string, number>();
  for (const [index, block] of scheduleBlocks.entries()) {
    intervalOrder.set(normalizeForMatch(block.interval), index + 1);
  }

  return [...rows].sort((a, b) => {
    const classCompare = a.className.localeCompare(b.className, "ro");
    if (classCompare !== 0) {
      return classCompare;
    }

    const dayCompare = dayOrder[a.day] - dayOrder[b.day];
    if (dayCompare !== 0) {
      return dayCompare;
    }

    const leftInterval = intervalOrder.get(normalizeForMatch(a.interval)) ?? Number.MAX_SAFE_INTEGER;
    const rightInterval = intervalOrder.get(normalizeForMatch(b.interval)) ?? Number.MAX_SAFE_INTEGER;

    if (leftInterval !== rightInterval) {
      return leftInterval - rightInterval;
    }

    return a.subject.localeCompare(b.subject, "ro");
  });
}

function resolveShiftConflicts(
  rows: Omit<TimetableRow, "id">[],
  scheduleBlocks: ScheduleBlock[]
) {
  const intervalSet = new Set<string>();

  for (const block of scheduleBlocks) {
    const normalized = normalizeInterval(block.interval, scheduleBlocks);

    if (/^\d{2}:\d{2}\s*-\s*\d{2}:\d{2}$/.test(normalized)) {
      intervalSet.add(normalized);
    }
  }

  for (const row of rows) {
    const normalized = normalizeInterval(row.interval, scheduleBlocks);

    if (/^\d{2}:\d{2}\s*-\s*\d{2}:\d{2}$/.test(normalized)) {
      intervalSet.add(normalized);
    }
  }

  const orderedIntervals = Array.from(intervalSet).sort((left, right) => {
    const leftMatch = left.match(/^(\d{2}):(\d{2})/);
    const rightMatch = right.match(/^(\d{2}):(\d{2})/);

    if (!leftMatch || !rightMatch) {
      return left.localeCompare(right, "ro");
    }

    const leftMinutes = Number.parseInt(leftMatch[1], 10) * 60 + Number.parseInt(leftMatch[2], 10);
    const rightMinutes =
      Number.parseInt(rightMatch[1], 10) * 60 + Number.parseInt(rightMatch[2], 10);

    return leftMinutes - rightMinutes;
  });

  if (orderedIntervals.length < 2) {
    return rows;
  }

  const intervalIndex = new Map<string, number>(
    orderedIntervals.map((value, index) => [value, index])
  );

  const normalizeRowInterval = (value: string) => normalizeInterval(value, scheduleBlocks);

  const splitTeachers = (value: string) =>
    value
      .split(/\s*[\/]\s*/)
      .map((item) => cleanTextCell(item))
      .filter((item) => item.length > 0 && normalizeForMatch(item) !== "NESPECIFICAT");

  const buildOccupancy = (baseRows: Omit<TimetableRow, "id">[]) => {
    const occupancy = new Map<string, Set<string>>();

    for (const row of baseRows) {
      const normalizedInterval = normalizeRowInterval(row.interval);
      const key = `${row.day}|${normalizedInterval}`;
      const teachers = splitTeachers(row.teacher);

      if (teachers.length === 0) {
        continue;
      }

      const set = occupancy.get(key) ?? new Set<string>();

      for (const teacher of teachers) {
        set.add(teacher);
      }

      occupancy.set(key, set);
    }

    return occupancy;
  };

  const countConflicts = (
    candidateRows: Omit<TimetableRow, "id">[],
    occupancy: Map<string, Set<string>>
  ) => {
    let conflicts = 0;

    for (const row of candidateRows) {
      const normalizedInterval = normalizeRowInterval(row.interval);
      const key = `${row.day}|${normalizedInterval}`;
      const occupiedTeachers = occupancy.get(key);

      if (!occupiedTeachers) {
        continue;
      }

      for (const teacher of splitTeachers(row.teacher)) {
        if (occupiedTeachers.has(teacher)) {
          conflicts += 1;
        }
      }
    }

    return conflicts;
  };

  const applyDelta = (candidateRows: Omit<TimetableRow, "id">[], delta: number) => {
    const shifted: Omit<TimetableRow, "id">[] = [];

    for (const row of candidateRows) {
      const normalizedInterval = normalizeRowInterval(row.interval);
      const idx = intervalIndex.get(normalizedInterval);

      if (idx === undefined) {
        return null;
      }

      const targetIndex = idx + delta;

      if (targetIndex < 0 || targetIndex >= orderedIntervals.length) {
        return null;
      }

      shifted.push({
        ...row,
        interval: orderedIntervals[targetIndex],
      });
    }

    return shifted;
  };

  const groupedIndexes = new Map<string, number[]>();

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const key = `${row.className}|${row.day}`;
    const list = groupedIndexes.get(key) ?? [];

    list.push(index);
    groupedIndexes.set(key, list);
  }

  const working = [...rows];

  for (let pass = 0; pass < 2; pass += 1) {
    let changed = false;

    for (const indexes of groupedIndexes.values()) {
      const currentGroup = indexes.map((idx) => working[idx]);

      if (currentGroup.length < 2) {
        continue;
      }

      const uniqueIndices = Array.from(
        new Set(
          currentGroup
            .map((row) => intervalIndex.get(normalizeRowInterval(row.interval)))
            .filter((value): value is number => value !== undefined)
        )
      ).sort((left, right) => left - right);

      if (uniqueIndices.length === 0) {
        continue;
      }

      let contiguous = true;

      for (let i = 1; i < uniqueIndices.length; i += 1) {
        if (uniqueIndices[i] !== uniqueIndices[i - 1] + 1) {
          contiguous = false;
          break;
        }
      }

      if (!contiguous) {
        continue;
      }

      const missingCount = orderedIntervals.length - uniqueIndices.length;

      if (missingCount <= 0) {
        continue;
      }

      const minIndex = uniqueIndices[0];
      const maxIndex = uniqueIndices[uniqueIndices.length - 1];

      const deltas: number[] = [0];

      if (minIndex === 0 && maxIndex < orderedIntervals.length - 1) {
        deltas.push(1);
      }

      if (maxIndex === orderedIntervals.length - 1 && minIndex > 0) {
        deltas.push(-1);
      }

      if (deltas.length === 1) {
        continue;
      }

      const indexSet = new Set(indexes);
      const baseRows = working.filter((_, idx) => !indexSet.has(idx));
      const occupancy = buildOccupancy(baseRows);

      const currentScore = countConflicts(currentGroup, occupancy);
      let bestScore = currentScore;
      let bestRows = currentGroup;

      for (const delta of deltas) {
        if (delta === 0) {
          continue;
        }

        const shifted = applyDelta(currentGroup, delta);

        if (!shifted) {
          continue;
        }

        const score = countConflicts(shifted, occupancy);

        if (score < bestScore) {
          bestScore = score;
          bestRows = shifted;
        }
      }

      if (bestScore < currentScore) {
        for (let offset = 0; offset < indexes.length; offset += 1) {
          working[indexes[offset]] = bestRows[offset];
        }

        changed = true;
      }
    }

    if (!changed) {
      break;
    }
  }

  return working;
}

export async function parseOrarPdf(options: ParseOrarPdfOptions): Promise<ParseOrarPdfResult> {
  const maxRows = Number.isFinite(options.maxRows) ? Math.max(1, options.maxRows ?? 15000) : 15000;

  // pdf.js fake worker in Node may fail to transfer ArrayBuffers backed by Node Buffer pools.
  // Copy into a standalone Uint8Array so transferable payloads remain clone-safe.
  const transferableData = new Uint8Array(options.buffer.byteLength);
  transferableData.set(options.buffer);

  const parser = new PDFParse({
    data: transferableData,
  });

  const parsedPdf = await (async () => {
    try {
      const text = await parser.getText({
        lineEnforce: true,
        itemJoiner: "",
        cellSeparator: " | ",
      });

      let tableError: unknown;
      let tables: {
        pages: Array<{ tables?: string[][][] }>;
        mergedTables: string[][][];
        total: number;
      };

      try {
        tables = await parser.getTable();
      } catch (error) {
        tableError = error;
        tables = {
          pages: [],
          mergedTables: [],
          total: 0,
        };
      }

      return { text, tables, tableError };
    } finally {
      await parser.destroy();
    }
  })();

  const lines = parsedPdf.text.text
    .replace(/\r/g, "\n")
    .split(/\n+/)
    .map((line) => cleanTextCell(line))
    .filter(Boolean);

  const classLookup = buildClassLookup(options.classes);
  const teacherLookup = buildTeacherLookup(options.teachers);
  const teacherInitialsLookup = buildTeacherInitialsLookup(teacherLookup);
  const parsedRowsFromClassPagesText: Omit<TimetableRow, "id">[] = [];
  const parsedRowsFromLines: Omit<TimetableRow, "id">[] = [];
  const parsedRowsFromTables: Omit<TimetableRow, "id">[] = [];
  let parsedRowsFromClassPages = 0;
  let parsedRowsFromBlocks = 0;
  const skippedSamples: string[] = [];

  for (const page of parsedPdf.text.pages) {
    const pageRows = parseRowsFromClassPageText(
      page.text,
      classLookup,
      options.scheduleBlocks,
      teacherLookup,
      teacherInitialsLookup
    );

    parsedRowsFromClassPagesText.push(...pageRows);
  }

  const allTables = parsedPdf.tables.pages.flatMap((page) => page.tables ?? []);

  for (const table of allTables) {
    if (parsedRowsFromTables.length >= maxRows) {
      break;
    }

    const classPageRows = parseRowsFromClassPageGrid(
      table,
      classLookup,
      options.scheduleBlocks,
      teacherLookup,
      teacherInitialsLookup
    );

    if (classPageRows.length > 0) {
      parsedRowsFromClassPages += classPageRows.length;
      parsedRowsFromTables.push(...classPageRows);
      continue;
    }

    parsedRowsFromTables.push(
      ...parseRowsFromTableGrid(
        table,
        classLookup,
        options.scheduleBlocks,
        teacherLookup,
        teacherInitialsLookup
      )
    );

    const lineFallback = parseRowsFromTableLines(
      table,
      classLookup,
      options.scheduleBlocks,
      teacherLookup
    );

    parsedRowsFromTables.push(...lineFallback.rows);

    for (const sample of lineFallback.skipped) {
      if (skippedSamples.length >= 20) {
        break;
      }

      skippedSamples.push(sample);
    }
  }

  if (parsedRowsFromClassPagesText.length === 0) {
    let currentClassContext: LookupEntry | null = null;
    let currentDayContext: TimetableDay | null = null;

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
      const line = lines[lineIndex];

      if (parsedRowsFromLines.length + parsedRowsFromTables.length >= maxRows) {
        break;
      }

      const detectedClass = findClassMatch(line, classLookup);
      const detectedDay = parseDay(line);

      if (detectedClass) {
        currentClassContext = detectedClass;
      }

      if (detectedDay) {
        currentDayContext = detectedDay;
      }

      if (isIntervalSequenceLine(line)) {
        const parsedBlock = parseRowsFromIntervalBlock(
          lines,
          lineIndex,
          currentClassContext,
          currentDayContext,
          classLookup,
          options.scheduleBlocks,
          teacherLookup
        );

        if (parsedBlock && parsedBlock.rows.length > 0) {
          parsedRowsFromLines.push(...parsedBlock.rows);
          parsedRowsFromBlocks += parsedBlock.rows.length;
          lineIndex += parsedBlock.consumedLines - 1;
          continue;
        }
      }

      if (shouldSkipLine(line)) {
        continue;
      }

      const fromDelimited = parseDelimitedRow(
        line,
        classLookup,
        options.scheduleBlocks,
        teacherLookup
      );

      const parsed =
        fromDelimited ??
        parseFreeTextRow(line, classLookup, options.scheduleBlocks, teacherLookup);

      if (parsed) {
        parsedRowsFromLines.push(parsed);
        continue;
      }

      if (skippedSamples.length < 20) {
        skippedSamples.push(line);
      }
    }
  }

  const parsedRows = [...parsedRowsFromTables, ...parsedRowsFromClassPagesText, ...parsedRowsFromLines];
  const normalizedTeachers = normalizeAndFillTeachers(parsedRows, options.teachers);

  // Apply Self-Healing Shift Resolver to fix collapsed empty cells (like in IX A)
  const shiftResolved = resolveShiftConflicts(normalizedTeachers.rows, options.scheduleBlocks);

  const deduplicated = deduplicateRows(shiftResolved);
  const sorted = sortRows(deduplicated, options.scheduleBlocks);

  const rows = sorted.map((row, index) => ({
    id: `row-${index + 1}`,
    ...row,
  }));

  const warnings: string[] = [];

  if (rows.length === 0) {
    warnings.push("Parserul nu a detectat randuri valide. Verifica formatul PDF si delimitatorii de tabel.");
  }

  if (skippedSamples.length > 0) {
    warnings.push(
      `Exista linii neinterpretate (${skippedSamples.length} exemple). Revizuieste datele inainte de publicare.`
    );
  }

  if (parsedRows.length > deduplicated.length) {
    warnings.push("Au fost detectate duplicate, care au fost eliminate automat.");
  }

  if (normalizedTeachers.inferredCount > 0) {
    warnings.push(
      `Au fost completati automat ${normalizedTeachers.inferredCount} profesori pe baza disciplinei.`
    );
  }

  if (parsedPdf.tableError) {
    warnings.push("Parserul de tabele nu a putut interpreta grila PDF; s-a folosit fallback pe text.");
  }

  if (parsedRowsFromTables.length > 0) {
    warnings.push(`Parser tabel: ${parsedRowsFromTables.length} randuri detectate.`);
  }

  if (parsedRowsFromClassPagesText.length > 0) {
    warnings.push(`Parser text-pagina clasa: ${parsedRowsFromClassPagesText.length} randuri detectate.`);
  }

  if (parsedRowsFromClassPages > 0) {
    warnings.push(`Parser grila clasa/pagina: ${parsedRowsFromClassPages} randuri detectate.`);
  }

  if (parsedRowsFromLines.length > 0) {
    warnings.push(`Parser text-linie: ${parsedRowsFromLines.length} randuri detectate.`);
  }

  if (parsedRowsFromBlocks > 0) {
    warnings.push(`Parser bloc intervale: ${parsedRowsFromBlocks} randuri detectate.`);
  }

  if (rows.length === 0 && skippedSamples.length > 0) {
    warnings.push(`Exemple neinterpretate: ${skippedSamples.slice(0, 3).join(" || ")}`);
  }

  return {
    rows,
    warnings,
    totalLines: lines.length,
    parsedLines: parsedRows.length,
    skippedSamples,
    tableCount: allTables.length,
  };
}
