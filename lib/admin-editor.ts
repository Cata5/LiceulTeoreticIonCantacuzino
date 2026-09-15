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
  "faqs",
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
  faqs: "Întrebări frecvente (FAQ)",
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
    // Entities & top sections
    settings: "Setări generale",
    news: "Noutăți",
    projects: "Proiecte",
    classes: "Clase",
    teachers: "Profesori",
    gallery: "Galerie",
    documents: "Documente",
    results: "Rezultate",
    pages: "Pagini",
    messages: "Mesaje",
    faqs: "Întrebări frecvente (FAQ)",

    // FAQ & schedule fields
    question: "Întrebare",
    answer: "Răspuns",
    scheduleSecretariat: "Program Secretariat",
    scheduleAudiente: "Program Audiențe",
    schedulePublic: "Program Relații cu Publicul",

    // Legal / Terms fields
    termeniSiConditii: "Termeni și Condiții",
    dispozitiiGenerale: "Dispoziții generale",
    scopulPlatformei: "Scopul platformei",
    proprietateIntelectuala: "Proprietate intelectuală",
    acurateteInformatii: "Acuratețea informațiilor",
    utilizareAcceptabila: "Utilizare acceptabilă",
    contactLitigii: "Contact și litigii",

    // Common fields
    id: "Identificator (ID)",
    title: "Titlu",
    name: "Nume",
    slug: "Identificator (slug)",
    excerpt: "Rezumat / Extras",
    summary: "Rezumat",
    description: "Descriere",
    content: "Conținut",
    date: "Data publicării",
    category: "Categorie",
    image: "Imagine",
    alt: "Text alternativ imagine",
    sourceUrl: "Link sursă externă",
    link: "Link extern proiect (URL)",
    linkText: "Text afișat pentru link (ex: Vezi aici)",
    externalUrl: "Link extern (opțional)",
    hasGallery: "Afișează galeria foto",
    sortOrder: "Ordine de afișare",
    tags: "Etichete",
    period: "Perioadă",
    type: "Tip",
    href: "Link (URL)",
    url: "Link (URL)",
    value: "Valoare",
    label: "Etichetă",
    links: "Link-uri",
    status: "Stare",

    // Classes & Teachers
    grade: "Nivel / Clasă (ex: IX, X, XI, XII)",
    profile: "Profil (ex: Real, Uman)",
    specialization: "Specializare",
    teacher: "Profesor diriginte",
    subject: "Disciplină / Materie",
    room: "Sală de clasă",
    students: "Număr elevi",
    role: "Rol / Funcție",
    email: "Adresă email",

    // Documents, Magazine & Schedule
    magazineIssues: "Ediții revistă",
    scheduleBlocks: "Intervale orare",
    timetableRows: "Linii orar școlar",
    schedulePdfUrl: "Fișier PDF orar",
    pdfUrl: "Fișier PDF",
    cover: "Copertă revistă",
    interval: "Interval orar",
    note: "Notă / Pauză",
    classId: "Identificator clasă",
    className: "Nume clasă",
    day: "Ziua săptămânii",

    // Results
    bacResults: "Rezultate Bacalaureat",
    admitereResults: "Rezultate Admitere / Evaluare",
    contestResults: "Rezultate Concursuri & Olimpiade",
    year: "An școlar",
    promoted: "Rată promovare",
    countyAverage: "Medie pe județ",
    details: "Detalii suplimentare",

    // Settings
    siteName: "Nume website",
    siteDescription: "Descriere website",
    siteUrl: "Adresă URL website",
    siteOgImage: "Imagine socială (OG Image)",
    contactAddress: "Adresă fizică",
    contactPostalCode: "Cod poștal",
    contactPhone: "Telefon contact",
    contactRds: "Telefon RDS",
    contactEmail: "Email contact",
    socialFacebook: "Link Facebook",
    socialMoodle: "Link Moodle",
    socialOrientare: "Link Orientare Școlară",
    socialCisco: "Link Cisco",
    logoDesktopLight: "Siglă desktop (temă deschisă)",
    logoDesktopDark: "Siglă desktop (temă întunecată)",
    logoMobileLight: "Siglă mobil (temă deschisă)",
    logoMobileDark: "Siglă mobil (temă întunecată)",
    navbar: "Meniu de navigare",
    footer: "Subsol pagină",

    // Pages
    homeHeroBadge: "Insignă / Text evidențiat Acasă",
    homeHeroTitle: "Titlu principal Acasă",
    homeHeroTagline: "Slogan principal Acasă",
    homeHeroDescription: "Descriere principală Acasă",
    homeHeroImage: "Imagine principală Acasă",
    homeHeroAlt: "Text alternativ imagine Acasă",
    homeAboutTitle: "Titlu secțiune „Despre noi”",
    homeAboutSubtitle: "Subtitlu secțiune „Despre noi”",
    homeStats: "Statistici reprezentative Acasă",
    contactTitle: "Titlu pagină Contact",
    contactDescription: "Descriere pagină Contact",
    contactImage: "Imagine pagină Contact",
    contactAlt: "Text alternativ imagine Contact",
    ofertaTitle: "Titlu Ofertă Educațională",
    ofertaDescription: "Descriere Ofertă Educațională",
    ofertaImage: "Imagine Ofertă Educațională",
    ofertaAlt: "Text alternativ Ofertă Educațională",

    // Messages
    senderName: "Nume expeditor",
    senderEmail: "Email expeditor",
    sentAt: "Data primirii",
    isRead: "Stare citire",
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
  const key = getPathKey(path).toLowerCase();
  const normalizedLabel = label.toLowerCase();
  if (
    key === "slug" ||
    key.endsWith("slug") ||
    key === "id" ||
    key.endsWith("id") ||
    key.endsWith("text") ||
    key.endsWith("title") ||
    key.endsWith("label") ||
    key.endsWith("name") ||
    key.endsWith("desc") ||
    key.endsWith("description") ||
    key === "linktext" ||
    key === "buttontext" ||
    normalizedLabel.includes("slug") ||
    normalizedLabel.includes("identificator") ||
    normalizedLabel.includes("text afișat") ||
    normalizedLabel.includes("text afisat") ||
    normalizedLabel.includes("etichetă") ||
    normalizedLabel.includes("eticheta") ||
    normalizedLabel.includes("titlu")
  ) {
    return false;
  }
  return /(url|href|link|image|cover|photo|avatar|logo|src|pdf)/i.test(`${key} ${label}`);
}

export function isLikelyImageField(path: PathSegment[], label: string) {
  const key = getPathKey(path).toLowerCase();
  const normalizedLabel = label.toLowerCase();
  if (
    key === "slug" ||
    key.endsWith("slug") ||
    key === "id" ||
    key.endsWith("id") ||
    key.endsWith("text") ||
    key.endsWith("title") ||
    key.endsWith("label") ||
    key.endsWith("name") ||
    key.endsWith("alt") ||
    key.endsWith("caption") ||
    normalizedLabel.includes("slug") ||
    normalizedLabel.includes("identificator") ||
    normalizedLabel.includes("text afișat") ||
    normalizedLabel.includes("text afisat") ||
    normalizedLabel.includes("etichetă") ||
    normalizedLabel.includes("eticheta") ||
    normalizedLabel.includes("titlu")
  ) {
    return false;
  }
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
      : `${Object.keys(item).length} câmpuri`;

    return { title, subtitle };
  }

  if (typeof item === "string") {
    return { title: truncateText(item) || fallbackTitle, subtitle: "Text" };
  }

  if (typeof item === "number") {
    return { title: String(item), subtitle: "Număr" };
  }

  if (typeof item === "boolean") {
    return { title: item ? "Adevărat" : "Fals", subtitle: "Comutator" };
  }

  return { title: fallbackTitle, subtitle: "Valoare" };
}

export function buildTemplate(value: JsonValue): JsonValue {
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return [];
    }
    return [buildTemplate(value[0])];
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
