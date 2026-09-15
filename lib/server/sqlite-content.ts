import Database from "better-sqlite3";

import type {
  ClassItem,
  ContactMessage,
  DocumentsData,
  FaqItem,
  GalleryItem,
  NewsArticle,
  PagesData,
  ProjectItem,
  ResultEntry,
  ResultsData,
  CustomResultSection,
  SettingsData,
  TeacherItem,
  TimetableRow,
  CustomPageItem,
  PageBlock,
  HeroType,
} from "@/lib/types";

export const ADMIN_ENTITIES = [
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

export type AdminEntity = (typeof ADMIN_ENTITIES)[number];

const EMPTY_DOCUMENTS_DATA: DocumentsData = {
  documents: [],
  documentCategories: ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"],
  magazineIssues: [],
  scheduleBlocks: [],
  schedulePdfUrl: "#",
  timetableRows: [],
};

const EMPTY_RESULTS_DATA: ResultsData = {
  bacResults: [],
  admitereResults: [],
  contestResults: [],
  specializari: [
    "Matematică-Informatică",
    "Științe ale Naturii",
    "Filologie",
    "Științe Sociale",
  ],
  customSections: [],
};

const EMPTY_PAGES_DATA: PagesData = {
  home: {
    hero: {
      badge: "",
      title: "",
      tagline: "",
      description: "",
      image: "",
      alt: "",
    },
    aboutOverview: {
      title: "",
      subtitle: "",
    },
    stats: [],
  },
  contact: {
    title: "",
    description: "",
    image: "",
    alt: "",
  },
  ofertaEducationala: {
    title: "",
    description: "",
    image: "",
    alt: "",
  },
  customPages: [],
};

const statementCache = new Map<string, Database.Statement>();

function prepare(db: Database.Database, key: string, sql: string) {
  const cached = statementCache.get(key);

  if (cached) {
    return cached;
  }

  const next = db.prepare(sql);
  statementCache.set(key, next);
  return next;
}

function toObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function toArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function toString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function toOptionalString(value: unknown) {
  if (typeof value !== "string") {
    return undefined;
  }

  return value;
}

function toInteger(value: unknown, fallback = 0) {
  const numericValue = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return Math.trunc(numericValue);
}

function parseJson<T>(raw: string, fallback: T) {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseStringArray(raw: string) {
  return parseJson<unknown[]>(raw, []).filter((item): item is string => typeof item === "string");
}

function parseNavbarLinks(raw: string): SettingsData["navbar"]["links"] {
  return parseJson<unknown[]>(raw, [])
    .map((item) => {
      const source = toObject(item);
      return {
        title: toString(source.title),
        href: toString(source.href),
      };
    })
    .filter((item) => item.title.length > 0 || item.href.length > 0);
}

const DEFAULT_TOPBAR_LINKS = [
  { title: "Admitere", href: "/oferta-educationala" },
  { title: "Orar", href: "/orar" },
  { title: "Clase", href: "/clase" },
  { title: "Rezultate", href: "/rezultate" },
  { title: "Documente", href: "/documente" },
  { title: "E-learning", href: "/elearning" },
  { title: "Orientare", href: "/orientare" },
];

function parseTopBarLinks(raw: string | null | undefined): SettingsData["navbar"]["links"] {
  if (!raw) {
    return DEFAULT_TOPBAR_LINKS;
  }
  const parsed = parseJson<unknown[]>(raw, []);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return DEFAULT_TOPBAR_LINKS;
  }
  const items = parsed
    .map((item) => {
      const source = toObject(item);
      return {
        title: toString(source.title),
        href: toString(source.href),
      };
    })
    .filter((item) => item.title.length > 0 || item.href.length > 0);
  return items.length > 0 ? items : DEFAULT_TOPBAR_LINKS;
}

function parseFooterLinks(raw: string): SettingsData["footer"]["links"] {
  return parseJson<unknown[]>(raw, [])
    .map((item) => {
      const source = toObject(item);
      return {
        label: toString(source.label),
        href: toString(source.href),
      };
    })
    .filter((item) => item.label.length > 0 || item.href.length > 0);
}

function parseHomeStats(raw: string): PagesData["home"]["stats"] {
  return parseJson<unknown[]>(raw, [])
    .map((item) => {
      const source = toObject(item);
      return {
        id: toString(source.id),
        label: toString(source.label),
        value: toString(source.value),
      };
    })
    .filter((item) => item.id.length > 0 || item.label.length > 0 || item.value.length > 0);
}

type SettingsRow = {
  site_name: string;
  site_description: string;
  site_url: string;
  site_og_image: string;
  contact_address: string;
  contact_postal_code: string;
  contact_phone: string;
  contact_rds: string;
  contact_email: string;
  contact_schedule_secretariat: string | null;
  contact_schedule_audiente: string | null;
  contact_schedule_public: string | null;
  social_facebook: string;
  social_moodle: string;
  social_orientare: string;
  social_cisco: string;
  logo_desktop_light: string;
  logo_desktop_dark: string;
  logo_mobile_light: string;
  logo_mobile_dark: string;
  navbar_links_json: string;
  footer_links_json: string;
  topbar_links_json: string | null;
};

function readSettings(db: Database.Database): Partial<SettingsData> {
  const row = prepare(
    db,
    "settings:select",
    `
      SELECT
        site_name,
        site_description,
        site_url,
        site_og_image,
        contact_address,
        contact_postal_code,
        contact_phone,
        contact_rds,
        contact_email,
        contact_schedule_secretariat,
        contact_schedule_audiente,
        contact_schedule_public,
        social_facebook,
        social_moodle,
        social_orientare,
        social_cisco,
        logo_desktop_light,
        logo_desktop_dark,
        logo_mobile_light,
        logo_mobile_dark,
        navbar_links_json,
        footer_links_json,
        topbar_links_json
      FROM settings
      WHERE id = 1
    `
  ).get() as SettingsRow | undefined;

  if (!row) {
    return {};
  }

  return {
    site: {
      name: row.site_name,
      description: row.site_description,
      url: row.site_url,
      ogImage: row.site_og_image,
      contact: {
        address: row.contact_address,
        postalCode: row.contact_postal_code,
        phone: row.contact_phone,
        rds: row.contact_rds,
        email: row.contact_email,
        scheduleSecretariat: row.contact_schedule_secretariat ?? "Luni – Vineri: 08:00 – 16:00",
        scheduleAudiente: row.contact_schedule_audiente ?? "Marți & Joi: 11:00 – 13:00",
        schedulePublic:
          row.contact_schedule_public ?? "Luni – Joi: 10:00 – 14:00 (Eliberare acte & adeverințe)",
      },
      social: {
        facebook: row.social_facebook,
        moodle: row.social_moodle,
        orientare: row.social_orientare,
        cisco: row.social_cisco,
      },
    },
    navbar: {
      logoDesktopLight: row.logo_desktop_light,
      logoDesktopDark: row.logo_desktop_dark,
      logoMobileLight: row.logo_mobile_light,
      logoMobileDark: row.logo_mobile_dark,
      links: parseNavbarLinks(row.navbar_links_json),
      topBarLinks: parseTopBarLinks(row.topbar_links_json),
    },
    footer: {
      links: parseFooterLinks(row.footer_links_json),
    },
  };
}

function writeSettings(db: Database.Database, data: unknown) {
  const source = toObject(data);
  const site = toObject(source.site);
  const siteContact = toObject(site.contact);
  const siteSocial = toObject(site.social);
  const navbar = toObject(source.navbar);
  const footer = toObject(source.footer);

  const navbarLinks = toArray<unknown>(navbar.links).map((item) => {
    const value = toObject(item);
    return {
      title: toString(value.title),
      href: toString(value.href),
    };
  });

  const topBarLinks = toArray<unknown>(navbar.topBarLinks).map((item) => {
    const value = toObject(item);
    return {
      title: toString(value.title),
      href: toString(value.href),
    };
  });

  const footerLinks = toArray<unknown>(footer.links).map((item) => {
    const value = toObject(item);
    return {
      label: toString(value.label),
      href: toString(value.href),
    };
  });

  prepare(
    db,
    "settings:upsert",
    `
      INSERT INTO settings (
        id,
        site_name,
        site_description,
        site_url,
        site_og_image,
        contact_address,
        contact_postal_code,
        contact_phone,
        contact_rds,
        contact_email,
        contact_schedule_secretariat,
        contact_schedule_audiente,
        contact_schedule_public,
        social_facebook,
        social_moodle,
        social_orientare,
        social_cisco,
        logo_desktop_light,
        logo_desktop_dark,
        logo_mobile_light,
        logo_mobile_dark,
        navbar_links_json,
        footer_links_json,
        topbar_links_json
      )
      VALUES (
        1,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?
      )
      ON CONFLICT(id) DO UPDATE SET
        site_name = excluded.site_name,
        site_description = excluded.site_description,
        site_url = excluded.site_url,
        site_og_image = excluded.site_og_image,
        contact_address = excluded.contact_address,
        contact_postal_code = excluded.contact_postal_code,
        contact_phone = excluded.contact_phone,
        contact_rds = excluded.contact_rds,
        contact_email = excluded.contact_email,
        contact_schedule_secretariat = excluded.contact_schedule_secretariat,
        contact_schedule_audiente = excluded.contact_schedule_audiente,
        contact_schedule_public = excluded.contact_schedule_public,
        social_facebook = excluded.social_facebook,
        social_moodle = excluded.social_moodle,
        social_orientare = excluded.social_orientare,
        social_cisco = excluded.social_cisco,
        logo_desktop_light = excluded.logo_desktop_light,
        logo_desktop_dark = excluded.logo_desktop_dark,
        logo_mobile_light = excluded.logo_mobile_light,
        logo_mobile_dark = excluded.logo_mobile_dark,
        navbar_links_json = excluded.navbar_links_json,
        footer_links_json = excluded.footer_links_json,
        topbar_links_json = excluded.topbar_links_json
    `
  ).run(
    toString(site.name),
    toString(site.description),
    toString(site.url),
    toString(site.ogImage),
    toString(siteContact.address),
    toString(siteContact.postalCode),
    toString(siteContact.phone),
    toString(siteContact.rds),
    toString(siteContact.email),
    toString(siteContact.scheduleSecretariat, "Luni – Vineri: 08:00 – 16:00"),
    toString(siteContact.scheduleAudiente, "Marți & Joi: 11:00 – 13:00"),
    toString(
      siteContact.schedulePublic,
      "Luni – Joi: 10:00 – 14:00 (Eliberare acte & adeverințe)"
    ),
    toString(siteSocial.facebook),
    toString(siteSocial.moodle),
    toString(siteSocial.orientare),
    toString(siteSocial.cisco),
    toString(navbar.logoDesktopLight),
    toString(navbar.logoDesktopDark),
    toString(navbar.logoMobileLight),
    toString(navbar.logoMobileDark),
    JSON.stringify(navbarLinks),
    JSON.stringify(footerLinks),
    JSON.stringify(topBarLinks.length > 0 ? topBarLinks : DEFAULT_TOPBAR_LINKS)
  );
}

type NewsRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_json: string;
  date: string;
  category: string;
  image: string;
  source_url: string;
};

function readNews(db: Database.Database): NewsArticle[] {
  const rows = prepare(
    db,
    "news:select-all",
    `
      SELECT
        id,
        slug,
        title,
        excerpt,
        content_json,
        date,
        category,
        image,
        source_url
      FROM news
      ORDER BY sort_order ASC
    `
  ).all() as NewsRow[];

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: parseStringArray(row.content_json),
    date: row.date,
    category: row.category as NewsArticle["category"],
    image: row.image,
    sourceUrl: row.source_url,
  }));
}

function writeNews(db: Database.Database, data: unknown) {
  const rows = toArray<unknown>(data);

  const deleteStatement = prepare(db, "news:delete-all", "DELETE FROM news");
  const insertStatement = prepare(
    db,
    "news:insert",
    `
      INSERT INTO news (
        id,
        slug,
        title,
        excerpt,
        content_json,
        date,
        category,
        image,
        source_url,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction((items: unknown[]) => {
    deleteStatement.run();

    items.forEach((item, index) => {
      const value = toObject(item);
      const content = toArray<unknown>(value.content)
        .map((entry) => toString(entry))
        .filter((entry) => entry.length > 0);

      insertStatement.run(
        toString(value.id),
        toString(value.slug),
        toString(value.title),
        toString(value.excerpt),
        JSON.stringify(content),
        toString(value.date),
        toString(value.category),
        toString(value.image),
        toString(value.sourceUrl),
        index
      );
    });
  });

  transaction(rows);
}

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description_json: string;
  image: string;
  tags_json: string;
  period: string;
  link?: string;
  link_text?: string;
  has_gallery?: number;
  gallery_json?: string;
};

function readProjects(db: Database.Database): ProjectItem[] {
  const rows = prepare(
    db,
    "projects:select-all",
    `
      SELECT
        id,
        slug,
        title,
        summary,
        description_json,
        image,
        tags_json,
        period,
        link,
        link_text,
        has_gallery,
        gallery_json
      FROM projects
      ORDER BY sort_order ASC
    `
  ).all() as ProjectRow[];

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    description: parseStringArray(row.description_json),
    image: row.image,
    tags: parseStringArray(row.tags_json),
    period: row.period,
    link: row.link ?? "",
    linkText: row.link_text ?? "",
    hasGallery: row.has_gallery === 1,
    gallery: parseStringArray(row.gallery_json ?? "[]"),
  }));
}

function writeProjects(db: Database.Database, data: unknown) {
  const rows = toArray<unknown>(data);

  const deleteStatement = prepare(db, "projects:delete-all", "DELETE FROM projects");
  const insertStatement = prepare(
    db,
    "projects:insert",
    `
      INSERT INTO projects (
        id,
        slug,
        title,
        summary,
        description_json,
        image,
        tags_json,
        period,
        link,
        link_text,
        has_gallery,
        gallery_json,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction((items: unknown[]) => {
    deleteStatement.run();

    items.forEach((item, index) => {
      const value = toObject(item);
      let description: string[] = [];
      if (Array.isArray(value.description)) {
        description = value.description
          .map((entry) => toString(entry))
          .filter((entry) => entry.length > 0);
      } else if (typeof value.description === "string" && value.description.trim().length > 0) {
        description = value.description
          .split(/\n\s*\n/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0);
      }

      const tags = toArray<unknown>(value.tags)
        .map((entry) => toString(entry))
        .filter((entry) => entry.length > 0);

      const gallery = toArray<unknown>(value.gallery)
        .map((entry) => toString(entry))
        .filter((entry) => entry.length > 0);

      const hasGallery =
        value.hasGallery === true ||
        (value.hasGallery === undefined && gallery.length > 0);

      const rawLink = toString(value.link ?? value.externalUrl);
      const rawLinkText = toString(value.linkText ?? value.link_text);

      insertStatement.run(
        toString(value.id),
        toString(value.slug),
        toString(value.title),
        toString(value.summary),
        JSON.stringify(description),
        toString(value.image),
        JSON.stringify(tags),
        toString(value.period),
        rawLink,
        rawLinkText,
        hasGallery ? 1 : 0,
        JSON.stringify(gallery),
        index
      );
    });
  });

  transaction(rows);
}

function readClasses(db: Database.Database): ClassItem[] {
  return prepare(
    db,
    "classes:select-all",
    `
      SELECT id, slug, name, grade, profile, specialization, teacher, room, students
      FROM classes
      ORDER BY sort_order ASC
    `
  ).all() as ClassItem[];
}

function inferLiceuSpecializationByClassName(className: string, fallback: string) {
  const normalized = className
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();

  const match = normalized.match(/^(IX|X|XI|XII)\s+([A-Z])\b/);

  if (!match) {
    return fallback;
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

  return fallback;
}

function writeClasses(db: Database.Database, data: unknown) {
  const rows = toArray<unknown>(data);

  const deleteStatement = prepare(db, "classes:delete-all", "DELETE FROM classes");
  const insertStatement = prepare(
    db,
    "classes:insert",
    `
      INSERT INTO classes (
        id,
        slug,
        name,
        grade,
        profile,
        specialization,
        teacher,
        room,
        students,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction((items: unknown[]) => {
    deleteStatement.run();

    items.forEach((item, index) => {
      const value = toObject(item);
      const className = toString(value.name);
      const specialization = inferLiceuSpecializationByClassName(
        className,
        toString(value.specialization)
      );

      insertStatement.run(
        toString(value.id),
        toString(value.slug),
        className,
        toString(value.grade),
        toString(value.profile),
        specialization,
        toString(value.teacher),
        toString(value.room),
        toInteger(value.students),
        index
      );
    });
  });

  transaction(rows);
}

function readTeachers(db: Database.Database): TeacherItem[] {
  return prepare(
    db,
    "teachers:select-all",
    `
      SELECT id, name, subject, role, email, image
      FROM teachers
      ORDER BY sort_order ASC
    `
  ).all() as TeacherItem[];
}

function writeTeachers(db: Database.Database, data: unknown) {
  const rows = toArray<unknown>(data);

  const deleteStatement = prepare(db, "teachers:delete-all", "DELETE FROM teachers");
  const insertStatement = prepare(
    db,
    "teachers:insert",
    `
      INSERT INTO teachers (
        id,
        name,
        subject,
        role,
        email,
        image,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction((items: unknown[]) => {
    deleteStatement.run();

    items.forEach((item, index) => {
      const value = toObject(item);

      insertStatement.run(
        toString(value.id),
        toString(value.name),
        toString(value.subject),
        toOptionalString(value.role) ?? null,
        toOptionalString(value.email) ?? null,
        toOptionalString(value.image) ?? null,
        index
      );
    });
  });

  transaction(rows);
}

function readGallery(db: Database.Database): GalleryItem[] {
  return prepare(
    db,
    "gallery:select-all",
    `
      SELECT id, title, image, category
      FROM gallery
      ORDER BY sort_order ASC
    `
  ).all() as GalleryItem[];
}

function writeGallery(db: Database.Database, data: unknown) {
  const rows = toArray<unknown>(data);

  const deleteStatement = prepare(db, "gallery:delete-all", "DELETE FROM gallery");
  const insertStatement = prepare(
    db,
    "gallery:insert",
    `
      INSERT INTO gallery (
        id,
        title,
        image,
        category,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction((items: unknown[]) => {
    deleteStatement.run();

    items.forEach((item, index) => {
      const value = toObject(item);
      insertStatement.run(
        toString(value.id),
        toString(value.title),
        toString(value.image),
        toString(value.category),
        index
      );
    });
  });

  transaction(rows);
}

type DocumentRow = {
  id: string;
  title: string;
  href: string;
  type: string;
  category: string | null;
};

type MagazineIssueRow = {
  id: string;
  title: string;
  school_year: string | null;
  editorial_team: string | null;
  description: string | null;
  pdf_url: string;
  cover: string;
};

type ScheduleBlockRow = {
  id: string;
  interval: string;
  note: string;
};

type TimetableRowSql = {
  id: string;
  class_id: string;
  class_name: string;
  day: string;
  interval: string;
  subject: string;
  teacher: string;
  room: string | null;
};

function readDocuments(db: Database.Database): DocumentsData {
  const documents = prepare(
    db,
    "documents:select-all",
    `
      SELECT id, title, href, type, category
      FROM documents
      ORDER BY sort_order ASC
    `
  ).all() as DocumentRow[];

  let categoryRows: Array<{ name: string }> = [];
  try {
    categoryRows = prepare(
      db,
      "document-categories:select-all",
      `
        SELECT name
        FROM document_categories
        ORDER BY sort_order ASC
      `
    ).all() as Array<{ name: string }>;
  } catch {
    categoryRows = [];
  }

  const defaultCategories = ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"];
  const categoriesSet = new Set<string>();
  const mergedCategories: string[] = [];

  categoryRows.forEach((row) => {
    const name = row.name?.trim();
    if (name && !categoriesSet.has(name)) {
      categoriesSet.add(name);
      mergedCategories.push(name);
    }
  });

  if (mergedCategories.length === 0) {
    defaultCategories.forEach((cat) => {
      if (!categoriesSet.has(cat)) {
        categoriesSet.add(cat);
        mergedCategories.push(cat);
      }
    });
  }

  documents.forEach((doc) => {
    const cat = doc.category?.trim();
    if (cat && !categoriesSet.has(cat)) {
      categoriesSet.add(cat);
      mergedCategories.push(cat);
    }
  });

  const magazineIssues = prepare(
    db,
    "magazine-issues:select-all",
    `
      SELECT id, title, school_year, editorial_team, description, pdf_url, cover
      FROM magazine_issues
      ORDER BY sort_order ASC
    `
  ).all() as MagazineIssueRow[];

  const scheduleBlocks = prepare(
    db,
    "schedule-blocks:select-all",
    `
      SELECT id, interval, note
      FROM schedule_blocks
      ORDER BY sort_order ASC
    `
  ).all() as ScheduleBlockRow[];

  const timetableRows = prepare(
    db,
    "timetable-rows:select-all",
    `
      SELECT id, class_id, class_name, day, interval, subject, teacher, room
      FROM timetable_rows
      ORDER BY sort_order ASC
    `
  ).all() as TimetableRowSql[];

  const meta = prepare(
    db,
    "documents-meta:select",
    "SELECT schedule_pdf_url FROM documents_meta WHERE id = 1"
  ).get() as { schedule_pdf_url: string } | undefined;

  return {
    documents: documents.map((item) => ({
      id: item.id,
      title: item.title,
      href: item.href,
      type: item.type,
      category: item.category?.trim() || "Tipizate – Şabloane",
    })),
    documentCategories: mergedCategories,
    magazineIssues: magazineIssues.map((item) => ({
      id: item.id,
      title: item.title,
      schoolYear: item.school_year?.trim() || undefined,
      editorialTeam: item.editorial_team?.trim() || undefined,
      description: item.description?.trim() || undefined,
      pdfUrl: item.pdf_url,
      cover: item.cover,
    })),
    scheduleBlocks: scheduleBlocks.map((item) => ({
      id: item.id,
      interval: item.interval,
      note: item.note,
    })),
    schedulePdfUrl: meta?.schedule_pdf_url ?? EMPTY_DOCUMENTS_DATA.schedulePdfUrl,
    timetableRows: timetableRows.map((item) => ({
      id: item.id,
      classId: item.class_id,
      className: item.class_name,
      day: item.day as TimetableRow["day"],
      interval: item.interval,
      subject: item.subject,
      teacher: item.teacher,
      room: item.room ?? undefined,
    })),
  };
}

function writeDocuments(db: Database.Database, data: unknown) {
  const source = toObject(data);

  const documents = toArray<unknown>(source.documents);
  const rawDocumentCategories = toArray<unknown>(source.documentCategories);
  const magazineIssues = toArray<unknown>(source.magazineIssues);
  const scheduleBlocks = toArray<unknown>(source.scheduleBlocks);
  const timetableRows = toArray<unknown>(source.timetableRows);

  const deleteDocuments = prepare(db, "documents:delete-all", "DELETE FROM documents");
  const deleteCategories = prepare(
    db,
    "document-categories:delete-all",
    "DELETE FROM document_categories"
  );
  const insertCategory = prepare(
    db,
    "document-categories:insert",
    `
      INSERT INTO document_categories (id, name, sort_order)
      VALUES (?, ?, ?)
    `
  );
  const deleteMagazineIssues = prepare(
    db,
    "magazine-issues:delete-all",
    "DELETE FROM magazine_issues"
  );
  const deleteScheduleBlocks = prepare(
    db,
    "schedule-blocks:delete-all",
    "DELETE FROM schedule_blocks"
  );
  const deleteTimetableRows = prepare(
    db,
    "timetable-rows:delete-all",
    "DELETE FROM timetable_rows"
  );

  const insertDocument = prepare(
    db,
    "documents:insert",
    `
      INSERT INTO documents (id, title, href, type, category, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `
  );

  const insertMagazineIssue = prepare(
    db,
    "magazine-issues:insert",
    `
      INSERT INTO magazine_issues (id, title, school_year, editorial_team, description, pdf_url, cover, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `
  );

  const insertScheduleBlock = prepare(
    db,
    "schedule-blocks:insert",
    `
      INSERT INTO schedule_blocks (id, interval, note, sort_order)
      VALUES (?, ?, ?, ?)
    `
  );

  const insertTimetableRow = prepare(
    db,
    "timetable-rows:insert",
    `
      INSERT INTO timetable_rows (
        id,
        class_id,
        class_name,
        day,
        interval,
        subject,
        teacher,
        room,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
  );

  const upsertMeta = prepare(
    db,
    "documents-meta:upsert",
    `
      INSERT INTO documents_meta (id, schedule_pdf_url)
      VALUES (1, ?)
      ON CONFLICT(id) DO UPDATE SET
        schedule_pdf_url = excluded.schedule_pdf_url
    `
  );

  const transaction = db.transaction(() => {
    deleteDocuments.run();
    try {
      deleteCategories.run();
    } catch {
      // Table may not exist yet in rare cases
    }
    deleteMagazineIssues.run();
    deleteScheduleBlocks.run();
    deleteTimetableRows.run();

    const savedCategorySet = new Set<string>();
    const categoriesToPersist: string[] = [];

    rawDocumentCategories.forEach((raw) => {
      const name = toString(raw).trim();
      if (name && !savedCategorySet.has(name)) {
        savedCategorySet.add(name);
        categoriesToPersist.push(name);
      }
    });

    ["Examene", "Activitati extrascolare", "Tipizate – Şabloane"].forEach((cat) => {
      if (!savedCategorySet.has(cat)) {
        savedCategorySet.add(cat);
        categoriesToPersist.push(cat);
      }
    });

    documents.forEach((item) => {
      const value = toObject(item);
      const cat = toString(value.category).trim() || "Tipizate – Şabloane";
      if (!savedCategorySet.has(cat)) {
        savedCategorySet.add(cat);
        categoriesToPersist.push(cat);
      }
    });

    categoriesToPersist.forEach((catName, index) => {
      try {
        insertCategory.run(`cat-${index}`, catName, index);
      } catch {
        // Ignore duplicate insert errors
      }
    });

    documents.forEach((item, index) => {
      const value = toObject(item);
      insertDocument.run(
        toString(value.id),
        toString(value.title),
        toString(value.href),
        toString(value.type),
        toString(value.category).trim() || "Tipizate – Şabloane",
        index
      );
    });

    magazineIssues.forEach((item, index) => {
      const value = toObject(item);
      insertMagazineIssue.run(
        toString(value.id),
        toString(value.title),
        toString(value.schoolYear ?? ""),
        toString(value.editorialTeam ?? ""),
        toString(value.description ?? ""),
        toString(value.pdfUrl),
        toString(value.cover),
        index
      );
    });

    scheduleBlocks.forEach((item, index) => {
      const value = toObject(item);
      insertScheduleBlock.run(
        toString(value.id),
        toString(value.interval),
        toString(value.note),
        index
      );
    });

    timetableRows.forEach((item, index) => {
      const value = toObject(item);
      insertTimetableRow.run(
        toString(value.id),
        toString(value.classId),
        toString(value.className),
        toString(value.day),
        toString(value.interval),
        toString(value.subject),
        toString(value.teacher),
        toOptionalString(value.room) ?? null,
        index
      );
    });

    upsertMeta.run(toString(source.schedulePdfUrl, EMPTY_DOCUMENTS_DATA.schedulePdfUrl));
  });

  transaction();
}

type ResultEntryRow = {
  result_group: "bac" | "admitere" | "contest";
  id: string | null;
  year: number;
  promoted: string;
  county_average: string;
  details: string;
  romana: string | null;
  mate: string | null;
  proba3: string | null;
  medie: string | null;
  specializare: string | null;
  admitted_count: number | null;
  contest_name: string | null;
  discipline: string | null;
  stage: string | null;
  award: string | null;
  student: string | null;
  mentor: string | null;
};

function readResults(db: Database.Database): ResultsData {
  const rows = prepare(
    db,
    "results:select-all",
    `
      SELECT
        result_group,
        id,
        year,
        promoted,
        county_average,
        details,
        romana,
        mate,
        proba3,
        medie,
        specializare,
        admitted_count,
        contest_name,
        discipline,
        stage,
        award,
        student,
        mentor
      FROM results_entries
      ORDER BY result_group ASC, sort_order ASC
    `
  ).all() as ResultEntryRow[];

  const specRows = prepare(
    db,
    "results-specializari:select",
    "SELECT name FROM results_specializari ORDER BY sort_order ASC"
  ).all() as { name: string }[];

  const specializari =
    specRows.length > 0
      ? specRows.map((r) => r.name)
      : [
          "Matematică-Informatică",
          "Științe ale Naturii",
          "Filologie",
          "Științe Sociale",
        ];

  type CustomSectionRow = {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    year: number;
    type: "bac" | "admitere" | "custom";
    sort_order: number;
  };

  let customSecRows: CustomSectionRow[] = [];
  try {
    customSecRows = prepare(
      db,
      "results-custom-sections:select",
      "SELECT id, slug, title, description, year, type, sort_order FROM results_custom_sections ORDER BY sort_order ASC"
    ).all() as CustomSectionRow[];
  } catch {
    customSecRows = [];
  }

  const customSectionsMap = new Map<string, CustomResultSection>();
  customSecRows.forEach((row) => {
    customSectionsMap.set(`custom_${row.id}`, {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description || undefined,
      year: row.year,
      type: row.type,
      entries: [],
    });
  });

  const grouped: ResultsData = {
    bacResults: [],
    admitereResults: [],
    contestResults: [],
    specializari,
    customSections: [],
  };

  rows.forEach((row) => {
    const contestName = row.contest_name || (row.result_group === "contest" ? row.details : undefined);
    const discipline = row.discipline || (row.result_group === "contest" ? row.specializare : undefined);
    const stage = row.stage || (row.result_group === "contest" ? row.county_average : undefined);
    const award = row.award || (row.result_group === "contest" ? row.promoted : undefined);

    const baseEntry: ResultEntry = {
      year: row.year,
      promoted: row.promoted,
      countyAverage: row.county_average,
      details: row.details,
      romana: row.romana || undefined,
      mate: row.mate || undefined,
      proba3: row.proba3 || undefined,
      medie: row.medie || undefined,
      specializare: row.specializare || undefined,
      admittedCount: row.admitted_count ?? undefined,
      contestName: contestName || undefined,
      discipline: discipline || undefined,
      stage: stage || undefined,
      award: award || undefined,
      student: row.student || undefined,
      mentor: row.mentor || undefined,
    };

    if (row.id) {
      baseEntry.id = row.id;
    }

    if (row.result_group === "bac") {
      grouped.bacResults.push(baseEntry);
      return;
    }

    if (row.result_group === "admitere") {
      grouped.admitereResults.push(baseEntry);
      return;
    }

    if (customSectionsMap.has(row.result_group)) {
      customSectionsMap.get(row.result_group)!.entries.push(baseEntry);
      return;
    }

    grouped.contestResults.push(baseEntry);
  });

  grouped.customSections = Array.from(customSectionsMap.values());

  return grouped;
}

function writeResults(db: Database.Database, data: unknown) {
  const source = toObject(data);

  const bacResults = toArray<unknown>(source.bacResults);
  const admitereResults = toArray<unknown>(source.admitereResults);
  const contestResults = toArray<unknown>(source.contestResults);
  const rawSpecializari = toArray<unknown>(source.specializari);
  const rawCustomSections = toArray<unknown>(source.customSections);

  const deleteStatement = prepare(db, "results:delete-all", "DELETE FROM results_entries");
  const insertStatement = prepare(
    db,
    "results:insert",
    `
      INSERT INTO results_entries (
        result_group,
        sort_order,
        id,
        year,
        promoted,
        county_average,
        details,
        romana,
        mate,
        proba3,
        medie,
        specializare,
        admitted_count,
        contest_name,
        discipline,
        stage,
        award,
        student,
        mentor
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
  );

  const deleteSpecializari = prepare(
    db,
    "results-specializari:delete-all",
    "DELETE FROM results_specializari"
  );
  const insertSpecializare = prepare(
    db,
    "results-specializari:insert",
    `
      INSERT INTO results_specializari (id, name, sort_order)
      VALUES (?, ?, ?)
    `
  );

  const deleteCustomSections = prepare(
    db,
    "results-custom-sections:delete-all",
    "DELETE FROM results_custom_sections"
  );
  const insertCustomSection = prepare(
    db,
    "results-custom-sections:insert",
    `
      INSERT INTO results_custom_sections (id, slug, title, description, year, type, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction(() => {
    deleteStatement.run();
    deleteSpecializari.run();
    deleteCustomSections.run();

    rawSpecializari.forEach((name, sIdx) => {
      const specName = toString(name).trim();
      if (specName) {
        insertSpecializare.run(`spec-${sIdx + 1}`, specName, sIdx);
      }
    });

    const insertGroup = (
      resultGroup: string,
      items: unknown[],
      defaultYear = 2025
    ) => {
      items.forEach((item, index) => {
        const value = toObject(item);
        const admitted = toInteger(value.admittedCount, -1);

        const cName = toOptionalString(value.contestName) ?? toOptionalString(value.details) ?? null;
        const cDiscipline = toOptionalString(value.discipline) ?? toOptionalString(value.specializare) ?? null;
        const cStage = toOptionalString(value.stage) ?? toOptionalString(value.countyAverage) ?? null;
        const cAward = toOptionalString(value.award) ?? toOptionalString(value.promoted) ?? null;
        const cStudent = toOptionalString(value.student) ?? null;
        const cMentor = toOptionalString(value.mentor) ?? null;

        insertStatement.run(
          resultGroup,
          index,
          toOptionalString(value.id) ?? null,
          toInteger(value.year, defaultYear),
          cAward ?? toString(value.promoted, toString(value.medie, "100%")),
          cStage ?? toString(value.countyAverage),
          cName ?? toString(value.details, "Reușit"),
          toOptionalString(value.romana) ?? null,
          toOptionalString(value.mate) ?? null,
          toOptionalString(value.proba3) ?? null,
          toOptionalString(value.medie) ?? null,
          cDiscipline ?? toOptionalString(value.specializare) ?? null,
          admitted >= 0 ? admitted : null,
          cName,
          cDiscipline,
          cStage,
          cAward,
          cStudent,
          cMentor
        );
      });
    };

    insertGroup("bac", bacResults);
    insertGroup("admitere", admitereResults);
    insertGroup("contest", contestResults);

    rawCustomSections.forEach((secItem, sIdx) => {
      const secObj = toObject(secItem);
      const sId = toString(secObj.id, `section-${sIdx + 1}`);
      const sSlug = toString(secObj.slug, sId);
      const sTitle = toString(secObj.title, `Secțiune ${sIdx + 1}`);
      const sDesc = toOptionalString(secObj.description) ?? null;
      const sYear = toInteger(secObj.year, 2025);
      const sType = toString(secObj.type, "bac") as "bac" | "admitere" | "custom";

      insertCustomSection.run(sId, sSlug, sTitle, sDesc, sYear, sType, sIdx);

      const sEntries = toArray<unknown>(secObj.entries);
      insertGroup(`custom_${sId}`, sEntries, sYear);
    });
  });

  transaction();
}

type PagesRow = {
  home_hero_badge: string;
  home_hero_title: string;
  home_hero_tagline: string;
  home_hero_description: string;
  home_hero_image: string;
  home_hero_alt: string;
  home_about_title: string;
  home_about_subtitle: string;
  home_stats_json: string;
  contact_title: string;
  contact_description: string;
  contact_image: string;
  contact_alt: string;
  oferta_title: string;
  oferta_description: string;
  oferta_image: string;
  oferta_alt: string;
  termeni_title?: string | null;
  termeni_description?: string | null;
  termeni_dispozitii?: string | null;
  termeni_scopul?: string | null;
  termeni_proprietate?: string | null;
  termeni_acuratete?: string | null;
  termeni_utilizare?: string | null;
  termeni_contact?: string | null;
};

type CustomPageRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  hero_type: string;
  hero_image: string | null;
  badge: string | null;
  blocks_json: string;
  is_published: number;
  sort_order: number;
};

export function readCustomPages(db: Database.Database): CustomPageItem[] {
  const rows = prepare(
    db,
    "custom_pages:select-all",
    `
      SELECT
        id,
        slug,
        title,
        description,
        hero_type,
        hero_image,
        badge,
        blocks_json,
        is_published,
        sort_order
      FROM custom_pages
      ORDER BY sort_order ASC, id ASC
    `
  ).all() as CustomPageRow[];

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    heroType: (row.hero_type as HeroType) || "standard",
    heroImage: row.hero_image || undefined,
    badge: row.badge || undefined,
    blocks: parseJson<PageBlock[]>(row.blocks_json, []),
    isPublished: row.is_published === 1,
    sortOrder: row.sort_order,
  }));
}

export function writeCustomPages(db: Database.Database, data: unknown) {
  const rows = toArray<unknown>(data);

  const deleteStatement = prepare(db, "custom_pages:delete-all", "DELETE FROM custom_pages");
  const insertStatement = prepare(
    db,
    "custom_pages:insert",
    `
      INSERT INTO custom_pages (
        id,
        slug,
        title,
        description,
        hero_type,
        hero_image,
        badge,
        blocks_json,
        is_published,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction((items: unknown[]) => {
    deleteStatement.run();

    items.forEach((item, index) => {
      const value = toObject(item);
      const id = toString(value.id) || `page-${index + 1}`;
      const slug = toString(value.slug)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-_]/g, "-")
        .replace(/-+/g, "-");
      const title = toString(value.title, "Pagină");
      const description = toString(value.description);
      const heroType = toString(value.heroType, "standard");
      const heroImage = toOptionalString(value.heroImage);
      const badge = toOptionalString(value.badge);
      const blocks = Array.isArray(value.blocks) ? value.blocks : [];
      const isPublished = value.isPublished === false ? 0 : 1;
      const sortOrder = toInteger(value.sortOrder, index);

      insertStatement.run(
        id,
        slug,
        title,
        description,
        heroType,
        heroImage || null,
        badge || null,
        JSON.stringify(blocks),
        isPublished,
        sortOrder
      );
    });
  });

  transaction(rows);
}

function readPages(db: Database.Database): PagesData {
  const customPages = readCustomPages(db);
  const row = prepare(
    db,
    "pages:select",
    `
      SELECT
        home_hero_badge,
        home_hero_title,
        home_hero_tagline,
        home_hero_description,
        home_hero_image,
        home_hero_alt,
        home_about_title,
        home_about_subtitle,
        home_stats_json,
        contact_title,
        contact_description,
        contact_image,
        contact_alt,
        oferta_title,
        oferta_description,
        oferta_image,
        oferta_alt,
        termeni_title,
        termeni_description,
        termeni_dispozitii,
        termeni_scopul,
        termeni_proprietate,
        termeni_acuratete,
        termeni_utilizare,
        termeni_contact
      FROM pages
      WHERE id = 1
    `
  ).get() as PagesRow | undefined;

  if (!row) {
    return {
      ...EMPTY_PAGES_DATA,
      customPages,
    };
  }

  return {
    home: {
      hero: {
        badge: row.home_hero_badge,
        title: row.home_hero_title,
        tagline: row.home_hero_tagline,
        description: row.home_hero_description,
        image: row.home_hero_image,
        alt: row.home_hero_alt,
      },
      aboutOverview: {
        title: row.home_about_title,
        subtitle: row.home_about_subtitle,
      },
      stats: parseHomeStats(row.home_stats_json),
    },
    contact: {
      title: row.contact_title,
      description: row.contact_description,
      image: row.contact_image,
      alt: row.contact_alt,
    },
    ofertaEducationala: {
      title: row.oferta_title,
      description: row.oferta_description,
      image: row.oferta_image,
      alt: row.oferta_alt,
    },
    termeniSiConditii: {
      title: row.termeni_title || "Termeni și Condiții de Utilizare",
      description:
        row.termeni_description ||
        "Condițiile generale de utilizare a platformei web oficiale a Liceului Teoretic „Ion Cantacuzino” din Pitești.",
      dispozitiiGenerale:
        row.termeni_dispozitii ||
        "Prezentul document stabilește termenii și condițiile de utilizare a site-ului oficial al unității de învățământ preuniversitar de stat Liceul Teoretic „Ion Cantacuzino” Pitești. Prin navigarea pe acest site, acceptați necondiționat termenii prezentați mai jos.",
      scopulPlatformei:
        row.termeni_scopul ||
        "Site-ul este creat și administrat cu scop educațional, civic și de utilitate publică, pentru a facilita informarea elevilor, părinților și publicului privind oferta educațională, orarul cursurilor, calendarele examenelor și proiectele liceului.",
      proprietateIntelectuala:
        row.termeni_proprietate ||
        "Toate materialele publicate pe acest site (sigla, elementele de identitate vizuală ale liceului, articolele de presă școlară, revista liceului, fotografiile și documentele) sunt protejate de legislația privind dreptul de autor (Legea nr. 8/1996). Preluarea este permisă doar în scop educațional și non-comercial cu citarea sursei.",
      acurateteInformatii:
        row.termeni_acuratete ||
        "Conducerea și colectivul liceului depun toate eforturile pentru ca datele publicate să fie actuale și corecte. În cazul oricăror neconcordanțe, documentele aprobate oficial de Consiliul de Administrație și afișate la avizierul fizic al liceului prevalează din punct de vedere juridic.",
      utilizareAcceptabila:
        row.termeni_utilizare ||
        "Utilizatorii se obligă să nu utilizeze formularele de contact pentru mesaje nesolicitate (spam), conținut calomnios sau tentative de compromitere a securității platformei. Orice tentativă de acces neautorizat va fi sesizată autorităților competente.",
      contactLitigii:
        row.termeni_contact ||
        "Pentru orice întrebări sau sesizări privind termenii de utilizare, vă rugăm să vă adresați secretariatului liceului la telefon (+40 248) 282 250 sau prin email la liceulteoreticioncantacuzino@yahoo.com.",
    },
    customPages,
  };
}

function writePages(db: Database.Database, data: unknown) {
  const source = toObject(data);
  const home = toObject(source.home);
  const hero = toObject(home.hero);
  const aboutOverview = toObject(home.aboutOverview);
  const contact = toObject(source.contact);
  const ofertaEducationala = toObject(source.ofertaEducationala);
  const termeni = toObject(source.termeniSiConditii);

  const homeStats = toArray<unknown>(home.stats).map((item) => {
    const value = toObject(item);
    return {
      id: toString(value.id),
      label: toString(value.label),
      value: toString(value.value),
    };
  });

  prepare(
    db,
    "pages:upsert",
    `
      INSERT INTO pages (
        id,
        home_hero_badge,
        home_hero_title,
        home_hero_tagline,
        home_hero_description,
        home_hero_image,
        home_hero_alt,
        home_about_title,
        home_about_subtitle,
        home_stats_json,
        contact_title,
        contact_description,
        contact_image,
        contact_alt,
        oferta_title,
        oferta_description,
        oferta_image,
        oferta_alt,
        termeni_title,
        termeni_description,
        termeni_dispozitii,
        termeni_scopul,
        termeni_proprietate,
        termeni_acuratete,
        termeni_utilizare,
        termeni_contact
      )
      VALUES (
        1,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?
      )
      ON CONFLICT(id) DO UPDATE SET
        home_hero_badge = excluded.home_hero_badge,
        home_hero_title = excluded.home_hero_title,
        home_hero_tagline = excluded.home_hero_tagline,
        home_hero_description = excluded.home_hero_description,
        home_hero_image = excluded.home_hero_image,
        home_hero_alt = excluded.home_hero_alt,
        home_about_title = excluded.home_about_title,
        home_about_subtitle = excluded.home_about_subtitle,
        home_stats_json = excluded.home_stats_json,
        contact_title = excluded.contact_title,
        contact_description = excluded.contact_description,
        contact_image = excluded.contact_image,
        contact_alt = excluded.contact_alt,
        oferta_title = excluded.oferta_title,
        oferta_description = excluded.oferta_description,
        oferta_image = excluded.oferta_image,
        oferta_alt = excluded.oferta_alt,
        termeni_title = excluded.termeni_title,
        termeni_description = excluded.termeni_description,
        termeni_dispozitii = excluded.termeni_dispozitii,
        termeni_scopul = excluded.termeni_scopul,
        termeni_proprietate = excluded.termeni_proprietate,
        termeni_acuratete = excluded.termeni_acuratete,
        termeni_utilizare = excluded.termeni_utilizare,
        termeni_contact = excluded.termeni_contact
    `
  ).run(
    toString(hero.badge),
    toString(hero.title),
    toString(hero.tagline),
    toString(hero.description),
    toString(hero.image),
    toString(hero.alt),
    toString(aboutOverview.title),
    toString(aboutOverview.subtitle),
    JSON.stringify(homeStats),
    toString(contact.title),
    toString(contact.description),
    toString(contact.image),
    toString(contact.alt),
    toString(ofertaEducationala.title),
    toString(ofertaEducationala.description),
    toString(ofertaEducationala.image),
    toString(ofertaEducationala.alt),
    toString(termeni.title, "Termeni și Condiții de Utilizare"),
    toString(
      termeni.description,
      "Condițiile generale de utilizare a platformei web oficiale a Liceului Teoretic „Ion Cantacuzino” din Pitești."
    ),
    toString(
      termeni.dispozitiiGenerale,
      "Prezentul document stabilește termenii și condițiile de utilizare a site-ului oficial al unității de învățământ preuniversitar de stat Liceul Teoretic „Ion Cantacuzino” Pitești. Prin navigarea pe acest site, acceptați necondiționat termenii prezentați mai jos."
    ),
    toString(
      termeni.scopulPlatformei,
      "Site-ul este creat și administrat cu scop educațional, civic și de utilitate publică, pentru a facilita informarea elevilor, părinților și publicului privind oferta educațională, orarul cursurilor, calendarele examenelor și proiectele liceului."
    ),
    toString(
      termeni.proprietateIntelectuala,
      "Toate materialele publicate pe acest site (sigla, elementele de identitate vizuală ale liceului, articolele de presă școlară, revista liceului, fotografiile și documentele) sunt protejate de legislația privind dreptul de autor (Legea nr. 8/1996). Preluarea este permisă doar în scop educațional și non-comercial cu citarea sursei."
    ),
    toString(
      termeni.acurateteInformatii,
      "Conducerea și colectivul liceului depun toate eforturile pentru ca datele publicate să fie actuale și corecte. În cazul oricăror neconcordanțe, documentele aprobate oficial de Consiliul de Administrație și afișate la avizierul fizic al liceului prevalează din punct de vedere juridic."
    ),
    toString(
      termeni.utilizareAcceptabila,
      "Utilizatorii se obligă să nu utilizeze formularele de contact pentru mesaje nesolicitate (spam), conținut calomnios sau tentative de compromitere a securității platformei. Orice tentativă de acces neautorizat va fi sesizată autorităților competente."
    ),
    toString(
      termeni.contactLitigii,
      "Pentru orice întrebări sau sesizări privind termenii de utilizare, vă rugăm să vă adresați secretariatului liceului la telefon (+40 248) 282 250 sau prin email la liceulteoreticioncantacuzino@yahoo.com."
    )
  );

  if (source.customPages !== undefined) {
    writeCustomPages(db, source.customPages);
  }
}

type ContactMessageRow = {
  id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  body: string;
  sent_at: string;
  is_read: number;
};

function readMessages(db: Database.Database): ContactMessage[] {
  const rows = prepare(
    db,
    "messages:select-all",
    `
      SELECT
        id,
        sender_name,
        sender_email,
        subject,
        body,
        sent_at,
        is_read
      FROM contact_messages
      ORDER BY sent_at DESC, id DESC
    `
  ).all() as ContactMessageRow[];

  return rows.map((row) => ({
    id: row.id,
    senderName: row.sender_name,
    senderEmail: row.sender_email,
    subject: row.subject,
    body: row.body,
    sentAt: row.sent_at,
    isRead: row.is_read === 1,
  }));
}

function writeMessages(db: Database.Database, data: unknown) {
  const rows = toArray<unknown>(data);

  const deleteStatement = prepare(db, "messages:delete-all", "DELETE FROM contact_messages");
  const insertStatement = prepare(
    db,
    "messages:insert",
    `
      INSERT INTO contact_messages (
        id,
        sender_name,
        sender_email,
        subject,
        body,
        sent_at,
        is_read
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction((items: unknown[]) => {
    deleteStatement.run();

    items.forEach((item) => {
      const value = toObject(item);

      insertStatement.run(
        toString(value.id),
        toString(value.senderName),
        toString(value.senderEmail),
        toString(value.subject),
        toString(value.body),
        toString(value.sentAt),
        value.isRead ? 1 : 0
      );
    });
  });

  transaction(rows);
}

export function isAdminEntity(value: string): value is AdminEntity {
  return ADMIN_ENTITIES.includes(value as AdminEntity);
}

export function getAdminEntities() {
  return [...ADMIN_ENTITIES];
}

export function readEntityFromDb(db: Database.Database, entity: AdminEntity): unknown {
  switch (entity) {
    case "settings":
      return readSettings(db);
    case "news":
      return readNews(db);
    case "projects":
      return readProjects(db);
    case "classes":
      return readClasses(db);
    case "teachers":
      return readTeachers(db);
    case "gallery":
      return readGallery(db);
    case "documents": {
      const data = readDocuments(db);
      return {
        ...EMPTY_DOCUMENTS_DATA,
        ...data,
      };
    }
    case "results": {
      const data = readResults(db);
      return {
        ...EMPTY_RESULTS_DATA,
        ...data,
      };
    }
    case "pages": {
      const data = readPages(db);
      return {
        ...EMPTY_PAGES_DATA,
        ...data,
      };
    }
    case "messages":
      return readMessages(db);
    case "faqs":
      return readFaqs(db);
    default:
      return null;
  }
}

export function writeEntityToDb(db: Database.Database, entity: AdminEntity, data: unknown) {
  switch (entity) {
    case "settings":
      writeSettings(db, data);
      return;
    case "news":
      writeNews(db, data);
      return;
    case "projects":
      writeProjects(db, data);
      return;
    case "classes":
      writeClasses(db, data);
      return;
    case "teachers":
      writeTeachers(db, data);
      return;
    case "gallery":
      writeGallery(db, data);
      return;
    case "documents":
      writeDocuments(db, data);
      return;
    case "results":
      writeResults(db, data);
      return;
    case "pages":
      writePages(db, data);
      return;
    case "messages":
      writeMessages(db, data);
      return;
    case "faqs":
      writeFaqs(db, data);
      return;
    default:
      return;
  }
}

export function readFaqs(db: Database.Database): FaqItem[] {
  return prepare(
    db,
    "faqs:select-all",
    `
      SELECT id, question, answer, category, sort_order AS sortOrder
      FROM faqs
      ORDER BY sort_order ASC
    `
  ).all() as FaqItem[];
}

export function writeFaqs(db: Database.Database, data: unknown) {
  const rows = toArray<unknown>(data);

  const deleteStatement = prepare(db, "faqs:delete-all", "DELETE FROM faqs");
  const insertStatement = prepare(
    db,
    "faqs:insert",
    `
      INSERT INTO faqs (
        id,
        question,
        answer,
        category,
        sort_order
      )
      VALUES (?, ?, ?, ?, ?)
    `
  );

  const transaction = db.transaction((items: unknown[]) => {
    deleteStatement.run();

    items.forEach((item, index) => {
      const value = toObject(item);
      const id = toString(value.id) || `faq-${index + 1}`;
      insertStatement.run(
        id,
        toString(value.question),
        toString(value.answer),
        toString(value.category, "General"),
        index
      );
    });
  });

  transaction(rows);
}

export function hasAnyContentRows(db: Database.Database) {
  const row = prepare(
    db,
    "content:has-any-rows",
    `
      SELECT
        (
          (SELECT COUNT(*) FROM settings) +
          (SELECT COUNT(*) FROM news) +
          (SELECT COUNT(*) FROM projects) +
          (SELECT COUNT(*) FROM classes) +
          (SELECT COUNT(*) FROM teachers) +
          (SELECT COUNT(*) FROM gallery) +
          (SELECT COUNT(*) FROM documents) +
          (SELECT COUNT(*) FROM magazine_issues) +
          (SELECT COUNT(*) FROM schedule_blocks) +
          (SELECT COUNT(*) FROM timetable_rows) +
          (SELECT COUNT(*) FROM documents_meta) +
          (SELECT COUNT(*) FROM results_entries) +
          (SELECT COUNT(*) FROM pages) +
          (SELECT COUNT(*) FROM custom_pages) +
          (SELECT COUNT(*) FROM contact_messages) +
          (SELECT COUNT(*) FROM faqs)
        ) AS total
    `
  ).get() as { total: number } | undefined;

  return (row?.total ?? 0) > 0;
}

export function getEntityCounts(db: Database.Database) {
  const getCount = (tableName: string) => {
    const row = db.prepare(`SELECT COUNT(*) as count FROM ${tableName}`).get() as { count: number };
    return row.count;
  };

  return {
    settings: getCount("settings"),
    news: getCount("news"),
    projects: getCount("projects"),
    classes: getCount("classes"),
    teachers: getCount("teachers"),
    gallery: getCount("gallery"),
    documents: getCount("documents") + getCount("magazine_issues") + getCount("schedule_blocks") + getCount("timetable_rows") + getCount("documents_meta"),
    results: getCount("results_entries"),
    pages: getCount("pages") + getCount("custom_pages"),
    messages: getCount("contact_messages"),
    faqs: getCount("faqs"),
  } satisfies Record<AdminEntity, number>;
}
