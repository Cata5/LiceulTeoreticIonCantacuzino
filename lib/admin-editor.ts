export const entities = [
  "settings",
  "news",
  "projects",
  "classes",
  "teachers",
  "gallery",
  "documents",
  "results",
  "pages",
  "messages",
] as const;

export type AdminEntity = (typeof entities)[number];
export type DocumentsAdminView = "docs" | "reviste" | "orar";

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };
export type PathSegment = string | number;

export const entityLabels: Record<AdminEntity, string> = {
  settings: "Setări generale",
  news: "Noutăți",
  projects: "Proiecte",
  classes: "Clase",
  teachers: "Profesori",
  gallery: "Galerie",
  documents: "Documente",
  results: "Rezultate",
  pages: "Pagini statice",
  messages: "Mesaje",
};

export function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isJsonValue(value: unknown): value is JsonValue {
  if (value === null) {
    return true;
  }

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return true;
  }

  if (Array.isArray(value)) {
    return value.every((item) => isJsonValue(item));
  }

  if (isJsonObject(value)) {
    return Object.values(value).every((item) => isJsonValue(item));
  }

  return false;
}

export function formatFieldLabel(key: string) {
  const translatedLabels: Record<string, string> = {
    documents: "Documente",
    magazineIssues: "Numere revistei",
    scheduleBlocks: "Orar",
    timetableRows: "Rânduri orar",
    schedulePdfUrl: "PDF orar",
    bacResults: "Rezultate BAC",
    admitereResults: "Rezultate admitere",
    contestResults: "Rezultate concursuri",
    navbar: "Bară de navigare",
    footer: "Subsol",
    logoDesktopLight: "Logo desktop deschis",
    logoDesktopDark: "Logo desktop închis",
    logoMobileLight: "Logo mobil deschis",
    logoMobileDark: "Logo mobil închis",
  };

  const translated = translatedLabels[key];

  if (translated) {
    return translated;
  }

  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

export function pathToId(path: PathSegment[]) {
  return path.length > 0 ? path.join(".") : "root";
}

export function truncateText(value: string, max = 80) {
  return value.length > max ? `${value.slice(0, max - 1)}...` : value;
}

export function isSafeAdminUrl(value: string) {
  const normalized = value.trim();

  if (normalized.length === 0) {
    return true;
  }

  if (normalized === "#") {
    return true;
  }

  if (normalized.startsWith("/") && !normalized.startsWith("//")) {
    return true;
  }

  try {
    const parsed = new URL(normalized);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getPathKey(path: PathSegment[]) {
  const last = path[path.length - 1];
  return typeof last === "string" ? last : "";
}

export function isLikelyUrlField(path: PathSegment[], label: string) {
  const key = getPathKey(path);
  return /(url|href|link|image|cover|photo|avatar|logo|src|pdf)/i.test(`${key} ${label}`);
}

export function isLikelyImageField(path: PathSegment[], label: string) {
  const key = getPathKey(path);
  return /(image|cover|photo|avatar|logo|thumbnail|banner|poster|icon)/i.test(
    `${key} ${label}`
  );
}

export function isLikelyPdfField(entity: AdminEntity, path: PathSegment[], label: string) {
  const key = getPathKey(path);

  if (entity === "classes") {
    return false;
  }

  if (entity === "settings" && path.includes("navbar")) {
    return false;
  }

  if (entity === "documents" && key === "href") {
    return true;
  }

  return /(pdf|document|file|href|url)/i.test(`${key} ${label}`);
}

export function collectInvalidUrlPaths(value: JsonValue, path: PathSegment[] = []): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectInvalidUrlPaths(item, [...path, index]));
  }

  if (isJsonObject(value)) {
    return Object.entries(value).flatMap(([key, nestedValue]) => {
      const nextPath = [...path, key];

      if (typeof nestedValue === "string" && isLikelyUrlField(nextPath, formatFieldLabel(key))) {
        return isSafeAdminUrl(nestedValue) ? [] : [pathToId(nextPath)];
      }

      return collectInvalidUrlPaths(nestedValue, nextPath);
    });
  }

  return [];
}

export function getCollectionItemPreview(item: JsonValue, index: number) {
  const fallbackTitle = `Element ${index + 1}`;

  if (isJsonObject(item)) {
    const titleKeys = ["title", "name", "label", "slug", "id", "year"];
    const subtitleKeys = [
      "value",
      "category",
      "specialization",
      "subject",
      "role",
      "period",
      "id",
      "slug",
    ];

    const titleEntry = titleKeys.find((key) => {
      const value = item[key];
      return typeof value === "string" || typeof value === "number";
    });

    const subtitleEntry = subtitleKeys.find((key) => {
      const value = item[key];
      return typeof value === "string" || typeof value === "number";
    });

    const title = titleEntry ? truncateText(String(item[titleEntry])) : fallbackTitle;

    const subtitle = subtitleEntry
      ? truncateText(`${formatFieldLabel(subtitleEntry)}: ${String(item[subtitleEntry])}`)
      : `${Object.keys(item).length} campuri`;

    return { title, subtitle };
  }

  if (typeof item === "string") {
    return { title: truncateText(item) || fallbackTitle, subtitle: "Text" };
  }

  if (typeof item === "number") {
    return { title: String(item), subtitle: "Numar" };
  }

  if (typeof item === "boolean") {
    return { title: item ? "true" : "false", subtitle: "Boolean" };
  }

  return { title: fallbackTitle, subtitle: "Valoare" };
}

export function buildTemplate(value: JsonValue): JsonValue {
  if (Array.isArray(value)) {
    return value.length > 0 ? buildTemplate(value[0]) : "";
  }

  if (isJsonObject(value)) {
    const template: JsonObject = {};

    for (const [key, nested] of Object.entries(value)) {
      template[key] = buildTemplate(nested);
    }

    return template;
  }

  if (typeof value === "number") {
    return 0;
  }

  if (typeof value === "boolean") {
    return false;
  }

  return "";
}

export function updateAtPath(
  value: JsonValue,
  path: PathSegment[],
  updater: (current: JsonValue) => JsonValue
): JsonValue {
  if (path.length === 0) {
    return updater(value);
  }

  const [segment, ...rest] = path;

  if (Array.isArray(value) && typeof segment === "number") {
    return value.map((item, index) =>
      index === segment ? updateAtPath(item, rest, updater) : item
    );
  }

  if (isJsonObject(value) && typeof segment === "string" && segment in value) {
    return {
      ...value,
      [segment]: updateAtPath(value[segment], rest, updater),
    };
  }

  return value;
}
