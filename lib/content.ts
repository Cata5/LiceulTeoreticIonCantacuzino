import type {
  ClassItem,
  DocumentsData,
  FaqItem,
  GalleryItem,
  NewsArticle,
  PagesData,
  ProjectItem,
  ResultsData,
  CustomResultSection,
  TeacherItem,
  TimetableRow,
  SettingsData,
  CustomPageItem,
} from "@/lib/types";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";
import { readEntitySync } from "@/lib/server/content-store";

const settingsFallback: SettingsData = {
  site: {
    name: "Liceul Teoretic Ion Cantacuzino",
    description:
      "Website oficial al Liceului Teoretic „Ion Cantacuzino” din Pitești: ofertă educațională, noutăți, rezultate și informații pentru elevi și părinți.",
    url: "https://liceulteoreticioncantacuzino.ro",
    ogImage: "/images/liceu1_1.jpg",
    contact: {
      address: "Str. Dr. Carol Davila, nr. 1, Cartier Gavana III, Pitești, Argeș",
      postalCode: "110286",
      phone: "(+40 248) 282 250",
      rds: "(40 348) 430 078",
      email: "liceulteoreticioncantacuzino@yahoo.com",
      scheduleSecretariat: "Luni – Vineri: 08:00 – 16:00",
      scheduleAudiente: "Marți & Joi: 11:00 – 13:00",
      schedulePublic: "Luni – Joi: 10:00 – 14:00 (Eliberare acte & adeverințe)",
    },
    social: {
      facebook: "https://www.facebook.com/Sanitar.Ion.Cantacuzino.Pitesti/",
      moodle: "https://liceulteoreticioncantacuzino.ro/moodlecantacuzino/",
      orientare: "https://osp.evolearn.info/",
      cisco: "https://www.netacad.com/",
    },
  },
  navbar: {
    logoDesktopLight: "/logo/logo_big.png",
    logoDesktopDark: "/logo/logo_big_inv.png",
    logoMobileLight: "/logo/logo.png",
    logoMobileDark: "/logo/logo_inversed.png",
    links: [
      { title: "Acasă", href: "/" },
      { title: "Istoric", href: "/istoric-liceu" },
      { title: "Ofertă educațională", href: "/oferta-educationala" },
      { title: "Noutăți", href: "/noutati" },
      { title: "Proiecte", href: "/proiecte" },
      { title: "Profesori", href: "/profesori" },
      { title: "Contact", href: "/contact" },
    ],
    topBarLinks: [
      { title: "Admitere", href: "/oferta-educationala" },
      { title: "Orar", href: "/orar" },
      { title: "Clase", href: "/clase" },
      { title: "Rezultate", href: "/rezultate" },
      { title: "Documente", href: "/documente" },
      { title: "E-learning", href: "/elearning" },
      { title: "Orientare", href: "/orientare" },
    ],
  },
  footer: {
    links: [
      { label: "Clase", href: "/clase" },
      { label: "Rezultate", href: "/rezultate" },
      { label: "Extrascolare", href: "/extrascolare" },
      { label: "Documente", href: "/documente" },
      { label: "Revista", href: "/revista" },
      { label: "E-learning", href: "/elearning" },
      { label: "Orientare", href: "/orientare" },
    ],
  },
};

export function getSettingsData() {
  return normalizeSettingsData(safeReadEntity<Partial<SettingsData>>("settings", settingsFallback));
}

function normalizeSettingsData(value: Partial<SettingsData>): SettingsData {
  return {
    site: {
      ...settingsFallback.site,
      ...value.site,
      ogImage: resolveRuntimeAssetPath(value.site?.ogImage ?? settingsFallback.site.ogImage),
      contact: {
        ...settingsFallback.site.contact,
        ...(value.site?.contact || {}),
      },
      social: {
        ...settingsFallback.site.social,
        ...(value.site?.social || {}),
      },
    },
    navbar: {
      ...settingsFallback.navbar,
      ...value.navbar,
      logoDesktopLight: resolveRuntimeAssetPath(
        value.navbar?.logoDesktopLight ?? settingsFallback.navbar.logoDesktopLight
      ),
      logoDesktopDark: resolveRuntimeAssetPath(
        value.navbar?.logoDesktopDark ?? settingsFallback.navbar.logoDesktopDark
      ),
      logoMobileLight: resolveRuntimeAssetPath(
        value.navbar?.logoMobileLight ?? settingsFallback.navbar.logoMobileLight
      ),
      logoMobileDark: resolveRuntimeAssetPath(
        value.navbar?.logoMobileDark ?? settingsFallback.navbar.logoMobileDark
      ),
      links: Array.isArray(value.navbar?.links) ? value.navbar.links : settingsFallback.navbar.links,
      topBarLinks: Array.isArray(value.navbar?.topBarLinks)
        ? value.navbar.topBarLinks
        : settingsFallback.navbar.topBarLinks,
    },
    footer: {
      ...settingsFallback.footer,
      ...value.footer,
      links: Array.isArray(value.footer?.links) ? value.footer.links : settingsFallback.footer.links,
    },
  };
}

function safeReadEntity<T>(
  entity: Parameters<typeof readEntitySync>[0],
  fallback: T
): T {
  try {
    return readEntitySync<T>(entity);
  } catch (error) {
    console.error(`Failed to read entity ${entity}:`, error);
    return fallback;
  }
}

function getSortedNews() {
  const allNews = safeReadEntity<NewsArticle[]>("news", []);
  return [...allNews]
    .map((item) => ({
      ...item,
      image: resolveRuntimeAssetPath(item.image),
    }))
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

const documentsFallback: DocumentsData = {
  documents: [],
  documentCategories: ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"],
  magazineIssues: [],
  scheduleBlocks: [],
  schedulePdfUrl: "#",
  timetableRows: [],
};

const resultsFallback: ResultsData = {
  bacResults: [
    { id: "CANT-BAC-01", romana: "9.70", mate: "9.90", proba3: "10.00", medie: "9.86", specializare: "Matematică-Informatică", details: "Reușit", year: 2025 },
    { id: "CANT-BAC-02", romana: "9.55", mate: "10.00", proba3: "9.85", medie: "9.80", specializare: "Științe ale Naturii", details: "Reușit", year: 2025 },
    { id: "CANT-BAC-03", romana: "9.80", mate: "9.60", proba3: "9.70", medie: "9.70", specializare: "Filologie", details: "Reușit", year: 2025 },
    { id: "CANT-BAC-04", romana: "9.40", mate: "9.75", proba3: "9.90", medie: "9.68", specializare: "Științe Sociale", details: "Reușit", year: 2025 },
    { id: "CANT-BAC-05", romana: "9.60", mate: "9.50", proba3: "9.80", medie: "9.63", specializare: "Matematică-Informatică", details: "Reușit", year: 2025 },
    { id: "CANT-BAC-06", romana: "9.25", mate: "9.80", proba3: "9.70", medie: "9.58", specializare: "Științe ale Naturii", details: "Reușit", year: 2025 },
  ],
  admitereResults: [
    { id: "CANT-ADM-01", romana: "9.80", mate: "10.00", medie: "9.90", specializare: "Matematică-Informatică", details: "Admis", year: 2025 },
    { id: "CANT-ADM-02", romana: "9.65", mate: "9.90", medie: "9.77", specializare: "Științe ale Naturii", details: "Admis", year: 2025 },
    { id: "CANT-ADM-03", romana: "9.80", mate: "9.65", medie: "9.72", specializare: "Filologie", details: "Admis", year: 2025 },
    { id: "CANT-ADM-04", romana: "9.50", mate: "9.80", medie: "9.65", specializare: "Științe Sociale", details: "Admis", year: 2025 },
    { id: "CANT-ADM-05", romana: "9.60", mate: "9.60", medie: "9.60", specializare: "Matematică-Informatică", details: "Admis", year: 2025 },
    { id: "CANT-ADM-06", romana: "9.40", mate: "9.70", medie: "9.55", specializare: "Științe ale Naturii", details: "Admis", year: 2025 },
  ],
  contestResults: [],
  specializari: [
    "Matematică-Informatică",
    "Științe ale Naturii",
    "Filologie",
    "Științe Sociale",
  ],
  customSections: [
    {
      id: "simulare-bac",
      slug: "simulare-bac",
      title: "Simulare Examen Bacalaureat",
      description: "Rezultatele înregistrate la simularea județeană a probelor scrise ale Examenului de Bacalaureat.",
      year: 2025,
      type: "bac",
      entries: [
        { id: "SIM-BAC-01", romana: "9.40", mate: "9.80", proba3: "9.70", medie: "9.63", specializare: "Matematică-Informatică", details: "Reușit", year: 2025 },
        { id: "SIM-BAC-02", romana: "9.20", mate: "9.60", proba3: "9.50", medie: "9.43", specializare: "Științe ale Naturii", details: "Reușit", year: 2025 },
        { id: "SIM-BAC-03", romana: "9.60", mate: "9.10", proba3: "9.30", medie: "9.33", specializare: "Filologie", details: "Reușit", year: 2025 },
        { id: "SIM-BAC-04", romana: "9.10", mate: "9.30", proba3: "9.20", medie: "9.20", specializare: "Științe Sociale", details: "Reușit", year: 2025 },
      ],
    },
  ],
};

const pagesFallback: PagesData = {
  home: {
    hero: {
      badge: "✦ Învățământ liceal și postliceal · Pitești, Argeș",
      title: "Liceul Teoretic Ion Cantacuzino",
      tagline: "„Fii precum o stea, având propria ta lege și propria ta traiectorie” – Ion Cantacuzino",
      description:
        "Învățământ liceal și postliceal de sănătate și asistență pedagogică (AMG și AMF), cu tradiție și rezultate în comunitatea din Pitești.",
      image: "/images/liceu1_1.jpg",
      alt: "Clădirea Liceului Teoretic Ion Cantacuzino",
    },
    aboutOverview: {
      title: "Despre liceu",
      subtitle:
        "O instituție cu tradiție în învățământul sanitar din Argeș, care continuă astăzi o ofertă educațională liceală și postliceală modernă.",
    },
    stats: [],
  },
  contact: {
    title: "Contact",
    description:
      "Ne puteți contacta telefonic, prin email sau direct la sediul liceului.",
    image: "/images/ion-cantacuzino.png",
    alt: "Sigla Liceului Teoretic Ion Cantacuzino",
  },
  ofertaEducationala: {
    title: "Ofertă educațională",
    description: "Alege traseul educațional potrivit: liceu sau postliceală.",
    image: "/images/liceu1_1.jpg",
    alt: "Clădirea Liceului Teoretic Ion Cantacuzino",
  },
  termeniSiConditii: {
    title: "Termeni și Condiții",
    description:
      "Regulile și principiile de utilizare a site-ului web oficial al Liceului Teoretic „Ion Cantacuzino” Pitești.",
    dispozitiiGenerale:
      "Prezentul document stabilește termenii și condițiile de utilizare a site-ului oficial al unității de învățământ preuniversitar de stat Liceul Teoretic „Ion Cantacuzino” Pitești. Prin navigarea pe acest site, acceptați necondiționat termenii prezentați mai jos.",
    scopulPlatformei:
      "Site-ul este creat și administrat cu scop educațional, civic și de utilitate publică, pentru a facilita informarea elevilor, părinților și publicului privind oferta educațională, orarul cursurilor, calendarele examenelor și proiectele liceului.",
    proprietateIntelectuala:
      "Toate materialele publicate pe acest site (inclusiv sigla și elementele de identitate vizuală ale liceului, articolele de presă școlară, numerele revistei liceului, fotografiile și documentele) sunt protejate de legislația privind dreptul de autor (Legea nr. 8/1996). Preluarea este permisă doar în scop educațional și non-comercial cu citarea sursei.",
    acurateteInformatii:
      "Conducerea și colectivul liceului depun toate eforturile pentru ca datele publicate să fie actuale și corecte. Cu toate acestea, în cazul oricăror neconcordanțe apărute ca urmare a unor modificări de ultim moment, documentele aprobate oficial de Consiliul de Administrație și afișate la avizierul fizic al liceului prevalează din punct de vedere juridic.",
    utilizareAcceptabila:
      "Utilizatorii se obligă să nu utilizeze formularele de contact pentru mesaje nesolicitate (spam), conținut calomnios sau tentative de compromitere a securității platformei. Orice tentativă de acces neautorizat va fi sesizată autorităților competente.",
    contactLitigii:
      "Pentru orice întrebări sau sesizări privind termenii de utilizare, vă rugăm să vă adresați secretariatului liceului la telefon (+40 248) 282 250 sau prin email la liceulteoreticioncantacuzino@yahoo.com.",
  },
  customPages: [],
};

export function getLatestNews(limit = 3) {
  return getSortedNews().slice(0, limit);
}

export function getAllNews() {
  return getSortedNews();
}

export function getNewsBySlug(slug: string) {
  return getSortedNews().find((item) => item.slug === slug);
}

export function getNewsCategories() {
  const allNews = getSortedNews();
  return Array.from(new Set(allNews.map((item) => item.category))).sort();
}

interface NewsFilterOptions {
  query?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}

export function getFilteredNews({
  query,
  category,
  page = 1,
  pageSize = 6,
}: NewsFilterOptions) {
  const allNews = getSortedNews();
  const normalizedQuery = query?.trim().toLowerCase() ?? "";

  const filtered = allNews.filter((article) => {
    const matchesQuery = normalizedQuery
      ? article.title.toLowerCase().includes(normalizedQuery) ||
        article.excerpt.toLowerCase().includes(normalizedQuery)
      : true;

    const matchesCategory =
      category && category !== "toate" ? article.category === category : true;

    return matchesQuery && matchesCategory;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    totalItems,
    totalPages,
    currentPage: safePage,
  };
}

export function getAllProjects() {
  return safeReadEntity<ProjectItem[]>("projects", []).map((item) => ({
    ...item,
    image: resolveRuntimeAssetPath(item.image),
    hasGallery: Boolean(item.hasGallery ?? (Array.isArray(item.gallery) && item.gallery.length > 0)),
    gallery: Array.isArray(item.gallery)
      ? item.gallery.map((g) => resolveRuntimeAssetPath(g))
      : [],
  }));
}

export function getProjectBySlug(slug: string) {
  return getAllProjects().find((item) => item.slug === slug);
}

function normalizeClassNameForMatch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function slugifyClassName(value: string) {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "clasa-necunoscuta";
}

function inferGradeFromClassName(className: string) {
  const normalized = normalizeClassNameForMatch(className);
  const liceuMatch = normalized.match(/^(IX|X|XI|XII)\b/);

  if (liceuMatch) {
    return liceuMatch[1];
  }

  if (/^PL\b/.test(normalized)) {
    return "Postliceala";
  }

  return "Nespecificat";
}

function inferProfileFromClassName(className: string) {
  const normalized = normalizeClassNameForMatch(className);

  if (/^PL\b/.test(normalized)) {
    return "Postliceal";
  }

  if (/^(IX|X|XI|XII)\b/.test(normalized)) {
    return "Teoretic";
  }

  return "Nespecificat";
}

function inferSpecializationFromClassName(className: string) {
  const normalized = normalizeClassNameForMatch(className);

  if (/^PL\b/.test(normalized)) {
    return "Nespecificata";
  }

  const match = normalized.match(/^(IX|X|XI|XII)\s+([A-Z])\b/);

  if (!match) {
    return "Nespecificata";
  }

  const classLetter = match[2];

  if (classLetter === "A") {
    return "Matematica-Informatica";
  }

  if (classLetter === "B" || classLetter === "C") {
    return "Stiinte ale naturii";
  }

  if (classLetter === "D" || classLetter === "E") {
    return "Filologie";
  }

  if (classLetter === "F") {
    return "Stiinte sociale";
  }

  return "Nespecificata";
}

function normalizeSubjectForMatch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function isDirSubject(subject: string) {
  const normalized = normalizeSubjectForMatch(subject);

  if (!normalized) {
    return false;
  }

  return normalized
    .split(/[\s/+-]+/)
    .some((token) => token === "DIR" || token === "OPDIR");
}

function pickMostFrequent(values: string[]) {
  if (values.length === 0) {
    return "";
  }

  const counts = new Map<string, number>();

  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  let winner = "";
  let bestCount = 0;

  for (const [value, count] of counts.entries()) {
    if (count > bestCount) {
      winner = value;
      bestCount = count;
    }
  }

  return winner;
}

function buildClassAutoMetadata(rows: TimetableRow[]) {
  const grouped = new Map<string, TimetableRow[]>();

  for (const row of rows) {
    const className = row.className?.trim();

    if (!className) {
      continue;
    }

    const key = normalizeClassNameForMatch(className);
    const previous = grouped.get(key) ?? [];
    previous.push(row);
    grouped.set(key, previous);
  }

  const metadata = new Map<
    string,
    {
      className: string;
      inferredTeacher: string;
      inferredRoom: string;
      inferredGrade: string;
      inferredProfile: string;
      inferredSpecialization: string;
    }
  >();

  for (const [key, classRows] of grouped.entries()) {
    const className = classRows[0]?.className?.trim() ?? key;

    const dirTeachers = classRows
      .filter((row) => isDirSubject(row.subject))
      .map((row) => row.teacher?.trim() ?? "")
      .filter((teacher) => teacher.length > 0 && teacher !== "Nespecificat");

    const rooms = classRows
      .map((row) => row.room?.trim() ?? "")
      .filter((room) => room.length > 0);

    metadata.set(key, {
      className,
      inferredTeacher: pickMostFrequent(dirTeachers),
      inferredRoom: pickMostFrequent(rooms),
      inferredGrade: inferGradeFromClassName(className),
      inferredProfile: inferProfileFromClassName(className),
      inferredSpecialization: inferSpecializationFromClassName(className),
    });
  }

  return metadata;
}

function compareClassOrder(left: ClassItem, right: ClassItem) {
  const gradeRank: Record<string, number> = {
    IX: 9,
    X: 10,
    XI: 11,
    XII: 12,
    POSTLICEALA: 20,
    NESPECIFICAT: 99,
  };

  const leftGrade = gradeRank[normalizeClassNameForMatch(left.grade)] ?? 99;
  const rightGrade = gradeRank[normalizeClassNameForMatch(right.grade)] ?? 99;

  if (leftGrade !== rightGrade) {
    return leftGrade - rightGrade;
  }

  return left.name.localeCompare(right.name, "ro");
}

export function getAllClasses() {
  const staticClasses = safeReadEntity<ClassItem[]>("classes", []);
  const timetableRows = getDocumentsData().timetableRows;
  const autoMetadata = buildClassAutoMetadata(timetableRows);
  const staticByName = new Map(staticClasses.map((item) => [normalizeClassNameForMatch(item.name), item]));

  const merged = staticClasses.map((item) => {
    const key = normalizeClassNameForMatch(item.name);
    const inferred = autoMetadata.get(key);

    return {
      ...item,
      grade: inferred?.inferredGrade && inferred.inferredGrade !== "Nespecificat"
        ? inferred.inferredGrade
        : item.grade,
      profile: inferred?.inferredProfile && inferred.inferredProfile !== "Nespecificat"
        ? inferred.inferredProfile
        : item.profile,
      specialization: item.specialization,
      teacher: inferred?.inferredTeacher || item.teacher,
      room: inferred?.inferredRoom || item.room,
    };
  });

  for (const [key, inferred] of autoMetadata.entries()) {
    if (staticByName.has(key)) {
      continue;
    }

    merged.push({
      id: `class-auto-${slugifyClassName(inferred.className)}`,
      slug: slugifyClassName(inferred.className),
      name: inferred.className,
      grade: inferred.inferredGrade,
      profile: inferred.inferredProfile,
      specialization:
        inferred.inferredSpecialization !== "Nespecificata"
          ? inferred.inferredSpecialization
          : inferred.inferredProfile === "Postliceal"
            ? "Postliceala"
            : "Nespecificata",
      teacher: inferred.inferredTeacher || "Nespecificat",
      room: inferred.inferredRoom || "-",
      students: 0,
    });
  }

  return merged.sort(compareClassOrder);
}

export function getClassBySlug(slug: string) {
  return getAllClasses().find((item) => item.slug === slug);
}

export function getAllTeachers() {
  return safeReadEntity<TeacherItem[]>("teachers", []).map((item) => ({
    ...item,
    image: item.image ? resolveRuntimeAssetPath(item.image) : item.image,
  }));
}

export function getAllGallery() {
  return safeReadEntity<GalleryItem[]>("gallery", []).map((item) => ({
    ...item,
    image: resolveRuntimeAssetPath(item.image),
  }));
}

export function getDocumentsData() {
  const data = safeReadEntity<DocumentsData>("documents", documentsFallback);

  return {
    ...data,
    documents: data.documents.map((item) => ({
      ...item,
      category: item.category || "Tipizate – Şabloane",
      href: resolveRuntimeAssetPath(item.href),
    })),
    documentCategories:
      Array.isArray(data.documentCategories) && data.documentCategories.length > 0
        ? data.documentCategories
        : ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"],
    magazineIssues: data.magazineIssues.map((item) => ({
      ...item,
      pdfUrl: resolveRuntimeAssetPath(item.pdfUrl),
      cover: resolveRuntimeAssetPath(item.cover),
    })),
    schedulePdfUrl: resolveRuntimeAssetPath(data.schedulePdfUrl),
    timetableRows: data.timetableRows.map((item) => ({ ...item })),
  };
}

export function getDocuments() {
  return getDocumentsData().documents;
}

export function getDocumentCategories(): string[] {
  const data = getDocumentsData();
  if (Array.isArray(data.documentCategories) && data.documentCategories.length > 0) {
    return data.documentCategories;
  }
  const set = new Set<string>();
  data.documents.forEach((d) => {
    if (d.category?.trim()) set.add(d.category.trim());
  });
  if (set.size === 0) {
    return ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"];
  }
  return Array.from(set);
}

export function getDocumentsByCategory(category?: string) {
  const documents = getDocuments();
  if (!category || category === "Toate") {
    return documents;
  }
  return documents.filter((doc) => doc.category === category);
}

export function getMagazineIssues() {
  return getDocumentsData().magazineIssues;
}

export function getScheduleBlocks() {
  return getDocumentsData().scheduleBlocks;
}

export function getSchedulePdfUrl() {
  return getDocumentsData().schedulePdfUrl;
}

export function getTimetableRows(): TimetableRow[] {
  return getDocumentsData().timetableRows;
}

export function getResultsData() {
  return safeReadEntity<ResultsData>("results", resultsFallback);
}

export function getBacResults() {
  return getResultsData().bacResults;
}

/** Rezultate individuale (cu note pe elev) – pentru tabelul oficial al admiterii */
export function getAdmitereResults() {
  return getResultsData().admitereResults.filter((r) => r.admittedCount === undefined);
}

/** Toate intrările de admitere, inclusiv istoricul agregat – pentru pagina de medii pe ani */
export function getAllAdmitereResults() {
  return getResultsData().admitereResults;
}

export function getContestResults() {
  return getResultsData().contestResults;
}

export function getResultsSpecializari(): string[] {
  const data = getResultsData();
  if (Array.isArray(data.specializari) && data.specializari.length > 0) {
    return data.specializari;
  }
  return [
    "Matematică-Informatică",
    "Științe ale Naturii",
    "Filologie",
    "Științe Sociale",
  ];
}

export function getCustomResultSections(): CustomResultSection[] {
  const data = getResultsData();
  return Array.isArray(data.customSections) ? data.customSections : [];
}

export function getCustomResultSectionBySlug(slug: string): CustomResultSection | undefined {
  const sections = getCustomResultSections();
  return sections.find((s) => s.slug.toLowerCase() === slug.toLowerCase());
}

export function getPagesData() {
  const data = safeReadEntity<PagesData>("pages", pagesFallback);

  return {
    ...data,
    home: {
      ...data.home,
      hero: {
        ...data.home.hero,
        image: resolveRuntimeAssetPath(data.home.hero.image),
      },
    },
    contact: {
      ...data.contact,
      image: resolveRuntimeAssetPath(data.contact.image),
    },
    ofertaEducationala: {
      ...data.ofertaEducationala,
      image: resolveRuntimeAssetPath(data.ofertaEducationala.image),
    },
  };
}

export function getAllCustomPages(): CustomPageItem[] {
  const pagesData = getPagesData();
  const pages = pagesData.customPages || [];
  return pages.map((page) => ({
    ...page,
    heroImage: page.heroImage ? resolveRuntimeAssetPath(page.heroImage) : undefined,
  }));
}

export function getCustomPageBySlug(slug: string): CustomPageItem | undefined {
  const all = getAllCustomPages();
  return all.find((p) => p.slug.toLowerCase() === slug.toLowerCase());
}

const faqsFallback: FaqItem[] = [
  {
    id: "faq-1",
    question: "Care sunt actele necesare pentru înscrierea în clasa a IX-a de liceu?",
    answer:
      "Dosarul de înscriere cuprinde: cererea tip de înscriere, certificatul de naștere al elevului (copie certificată conform cu originalul), cartea de identitate a elevului (unde este cazul) și a părinților/tutorilor legali, adeverința cu notele și media de admitere/Evaluare Națională, foaia matricolă pentru clasele V–VIII și fișa medicală cu istoricul vaccinărilor.",
    category: "Admitere",
    sortOrder: 0,
  },
  {
    id: "faq-2",
    question: "Cum se organizează admiterea la Școala Postliceală Sanitară (calificările AMG și AMF)?",
    answer:
      "Admiterea la Școala Postliceală Sanitară se desfășoară conform metodologiei Ministerului Educației: pe bază de dosar pentru locurile cu taxă și prin concurs de selecție (test grilă) pentru locurile finanțate de la buget. Se pot înscrie absolvenți de liceu cu sau fără diplomă de bacalaureat.",
    category: "Postliceală",
    sortOrder: 1,
  },
  {
    id: "faq-3",
    question: "Care este procedura de transfer a unui elev la Liceul Teoretic „Ion Cantacuzino”?",
    answer:
      "Cererile de transfer se depun la secretariat în perioadele intersemestriale sau în vacanța de vară. Transferul este condiționat de existența locurilor libere în clasa dorită, obținerea unei medii cel puțin egale cu a ultimului promovat din clasa respectivă și promovarea eventualelor examene de diferență, cu avizul Consiliului de Administrație.",
    category: "Secretariat",
    sortOrder: 2,
  },
  {
    id: "faq-4",
    question: "Unde pot consulta orarul claselor și calendarul examenelor naționale?",
    answer:
      "Orarul școlar este disponibil în timp real în secțiunea Orar a site-ului, cu filtrare rapidă după clasă, zi și interval orar. De asemenea, calendarele oficiale pentru Examenul de Bacalaureat și Certificarea Competențelor Profesionale sunt actualizate la Noutăți și în secțiunea Documente.",
    category: "Cursuri",
    sortOrder: 3,
  },
  {
    id: "faq-5",
    question: "Cum pot solicita o adeverință de elev sau o foaie matricolă de la secretariat?",
    answer:
      "Cererile pentru eliberarea adeverințelor de studii sau a duplicatelor de acte pot fi depuse direct la secretariatul liceului în timpul programului cu publicul (Luni – Joi: 10:00 – 14:00) sau pot fi solicitate pe adresa oficială de email: liceulteoreticioncantacuzino@yahoo.com.",
    category: "Secretariat",
    sortOrder: 4,
  },
  {
    id: "faq-6",
    question: "Ce oportunități și dotări moderne oferă laboratorul inteligent SmartLab?",
    answer:
      "SmartLab este dotat cu tehnologii avansate pentru educația digitală și STEM: ecrane interactive, roboți educaționali programabili, imprimante și scanere 3D, căști VR pentru explorare anatomică și științifică, precum și kituri de senzori și automatizări pentru pregătirea practică a elevilor.",
    category: "Facilități",
    sortOrder: 5,
  },
];

export function getAllFaqs(): FaqItem[] {
  const items = safeReadEntity<FaqItem[]>("faqs", faqsFallback);
  return items && items.length > 0 ? items : faqsFallback;
}

export function getFaqsByCategory(category?: string): FaqItem[] {
  const all = getAllFaqs();
  if (!category || category === "Toate") {
    return all;
  }
  return all.filter((item) => item.category === category);
}

export function getFaqCategories(): string[] {
  const all = getAllFaqs();
  const set = new Set<string>();
  all.forEach((item) => {
    if (item.category) set.add(item.category);
  });
  return ["Toate", ...Array.from(set)];
}

