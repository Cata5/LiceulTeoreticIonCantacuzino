import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.sqlite");

let dbInstance: Database.Database | null = null;

function ensureDataDirectory() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function applyPragmas(db: Database.Database) {
  db.pragma("journal_mode = WAL");
  db.pragma("synchronous = NORMAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
}

function ensureSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      site_name TEXT NOT NULL,
      site_description TEXT NOT NULL,
      site_url TEXT NOT NULL,
      site_og_image TEXT NOT NULL,
      contact_address TEXT NOT NULL,
      contact_postal_code TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      contact_rds TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      social_facebook TEXT NOT NULL,
      social_moodle TEXT NOT NULL,
      social_orientare TEXT NOT NULL,
      social_cisco TEXT NOT NULL,
      logo_desktop_light TEXT NOT NULL,
      logo_desktop_dark TEXT NOT NULL,
      logo_mobile_light TEXT NOT NULL,
      logo_mobile_dark TEXT NOT NULL,
      navbar_links_json TEXT NOT NULL,
      footer_links_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS news (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content_json TEXT NOT NULL,
      date TEXT NOT NULL,
      category TEXT NOT NULL,
      image TEXT NOT NULL,
      source_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      description_json TEXT NOT NULL,
      image TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      period TEXT NOT NULL,
      link TEXT DEFAULT '',
      link_text TEXT DEFAULT '',
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      grade TEXT NOT NULL,
      profile TEXT NOT NULL,
      specialization TEXT NOT NULL,
      teacher TEXT NOT NULL,
      room TEXT NOT NULL,
      students INTEGER NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS teachers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subject TEXT NOT NULL,
      role TEXT,
      email TEXT,
      image TEXT,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      image TEXT NOT NULL,
      category TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      href TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Tipizate – Şabloane',
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS document_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS magazine_issues (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      school_year TEXT,
      editorial_team TEXT,
      description TEXT,
      pdf_url TEXT NOT NULL,
      cover TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS schedule_blocks (
      id TEXT PRIMARY KEY,
      interval TEXT NOT NULL,
      note TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS timetable_rows (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL,
      class_name TEXT NOT NULL,
      day TEXT NOT NULL,
      interval TEXT NOT NULL,
      subject TEXT NOT NULL,
      teacher TEXT NOT NULL,
      room TEXT,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS documents_meta (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      schedule_pdf_url TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS results_entries (
      result_group TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      id TEXT,
      year INTEGER NOT NULL,
      promoted TEXT NOT NULL,
      county_average TEXT NOT NULL,
      details TEXT NOT NULL,
      PRIMARY KEY (result_group, sort_order)
    );

    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      home_hero_badge TEXT NOT NULL,
      home_hero_title TEXT NOT NULL,
      home_hero_tagline TEXT NOT NULL,
      home_hero_description TEXT NOT NULL,
      home_hero_image TEXT NOT NULL,
      home_hero_alt TEXT NOT NULL,
      home_about_title TEXT NOT NULL,
      home_about_subtitle TEXT NOT NULL,
      home_stats_json TEXT NOT NULL,
      contact_title TEXT NOT NULL,
      contact_description TEXT NOT NULL,
      contact_image TEXT NOT NULL,
      contact_alt TEXT NOT NULL,
      oferta_title TEXT NOT NULL,
      oferta_description TEXT NOT NULL,
      oferta_image TEXT NOT NULL,
      oferta_alt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      sent_at TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      sort_order INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_news_sort_order ON news(sort_order);
    CREATE INDEX IF NOT EXISTS idx_projects_sort_order ON projects(sort_order);
    CREATE INDEX IF NOT EXISTS idx_classes_sort_order ON classes(sort_order);
    CREATE INDEX IF NOT EXISTS idx_teachers_sort_order ON teachers(sort_order);
    CREATE INDEX IF NOT EXISTS idx_gallery_sort_order ON gallery(sort_order);
    CREATE INDEX IF NOT EXISTS idx_documents_sort_order ON documents(sort_order);
    CREATE INDEX IF NOT EXISTS idx_magazine_issues_sort_order ON magazine_issues(sort_order);
    CREATE INDEX IF NOT EXISTS idx_schedule_blocks_sort_order ON schedule_blocks(sort_order);
    CREATE INDEX IF NOT EXISTS idx_timetable_rows_sort_order ON timetable_rows(sort_order);
    CREATE INDEX IF NOT EXISTS idx_results_entries_group_order ON results_entries(result_group, sort_order);
    CREATE INDEX IF NOT EXISTS idx_contact_messages_sent_at ON contact_messages(sent_at DESC);
    CREATE INDEX IF NOT EXISTS idx_contact_messages_is_read_sent_at ON contact_messages(is_read, sent_at DESC);
    CREATE INDEX IF NOT EXISTS idx_faqs_sort_order ON faqs(sort_order);
    CREATE INDEX IF NOT EXISTS idx_document_categories_sort_order ON document_categories(sort_order);
  `);

  const docColumns = db.prepare("PRAGMA table_info(documents)").all() as Array<{ name: string }>;
  const docColNames = new Set(docColumns.map((c) => c.name));

  if (!docColNames.has("category")) {
    db.exec("ALTER TABLE documents ADD COLUMN category TEXT NOT NULL DEFAULT 'Tipizate – Şabloane';");
  }

  // Seed default document categories if none exist
  const catCount = (db.prepare("SELECT COUNT(*) as count FROM document_categories").get() as { count: number }).count;
  if (catCount === 0) {
    const insertCat = db.prepare("INSERT INTO document_categories (id, name, sort_order) VALUES (?, ?, ?)");
    insertCat.run("cat-examene", "Examene", 0);
    insertCat.run("cat-extrascolare", "Activitati extrascolare", 1);
    insertCat.run("cat-tipizate", "Tipizate – Şabloane", 2);
  }

  // Categorize existing default documents if they still have the default fallback
  db.exec(`
    UPDATE documents SET category = 'Tipizate – Şabloane' WHERE id IN ('doc-1', 'doc-3', 'doc-4');
    UPDATE documents SET category = 'Examene' WHERE id IN ('doc-2', 'doc-5');
  `);

  // If no document exists in 'Activitati extrascolare', add initial documents so each category has content
  const extrascolareCount = (
    db.prepare("SELECT COUNT(*) as count FROM documents WHERE category = 'Activitati extrascolare'").get() as { count: number }
  ).count;

  if (extrascolareCount === 0) {
    const insertDoc = db.prepare(
      "INSERT OR IGNORE INTO documents (id, title, href, type, category, sort_order) VALUES (?, ?, ?, ?, ?, ?)"
    );
    insertDoc.run(
      "doc-6",
      "Calendar activități extrașcolare și cercuri 2025-2026",
      "#",
      "PDF",
      "Activitati extrascolare",
      5
    );
    insertDoc.run(
      "doc-7",
      "Ghid de participare voluntariat și cluburi elevi",
      "#",
      "PDF",
      "Activitati extrascolare",
      6
    );
  }

  const settingsColumns = db.prepare("PRAGMA table_info(settings)").all() as Array<{ name: string }>;
  const columnNames = new Set(settingsColumns.map((c) => c.name));

  if (!columnNames.has("contact_schedule_secretariat")) {
    db.exec("ALTER TABLE settings ADD COLUMN contact_schedule_secretariat TEXT;");
  }
  if (!columnNames.has("contact_schedule_audiente")) {
    db.exec("ALTER TABLE settings ADD COLUMN contact_schedule_audiente TEXT;");
  }
  if (!columnNames.has("contact_schedule_public")) {
    db.exec("ALTER TABLE settings ADD COLUMN contact_schedule_public TEXT;");
  }
  if (!columnNames.has("topbar_links_json")) {
    db.exec("ALTER TABLE settings ADD COLUMN topbar_links_json TEXT;");
    const defaultTopBarJson = JSON.stringify([
      { title: "Admitere", href: "/oferta-educationala" },
      { title: "Orar", href: "/orar" },
      { title: "Clase", href: "/clase" },
      { title: "Rezultate", href: "/rezultate" },
      { title: "Documente", href: "/documente" },
      { title: "E-learning", href: "/elearning" },
      { title: "Orientare", href: "/orientare" },
    ]);
    db.prepare("UPDATE settings SET topbar_links_json = ? WHERE id = 1 AND (topbar_links_json IS NULL OR topbar_links_json = '')").run(defaultTopBarJson);
  }

  const pagesColumns = db.prepare("PRAGMA table_info(pages)").all() as Array<{ name: string }>;
  const pagesColNames = new Set(pagesColumns.map((c) => c.name));

  if (!pagesColNames.has("termeni_dispozitii")) {
    db.exec(`
      ALTER TABLE pages ADD COLUMN termeni_title TEXT;
      ALTER TABLE pages ADD COLUMN termeni_description TEXT;
      ALTER TABLE pages ADD COLUMN termeni_dispozitii TEXT;
      ALTER TABLE pages ADD COLUMN termeni_scopul TEXT;
      ALTER TABLE pages ADD COLUMN termeni_proprietate TEXT;
      ALTER TABLE pages ADD COLUMN termeni_acuratete TEXT;
      ALTER TABLE pages ADD COLUMN termeni_utilizare TEXT;
      ALTER TABLE pages ADD COLUMN termeni_contact TEXT;
    `);
  }

  const magColumns = db.prepare("PRAGMA table_info(magazine_issues)").all() as Array<{ name: string }>;
  const magColNames = new Set(magColumns.map((c) => c.name));

  if (!magColNames.has("school_year")) {
    db.exec("ALTER TABLE magazine_issues ADD COLUMN school_year TEXT;");
  }
  if (!magColNames.has("editorial_team")) {
    db.exec("ALTER TABLE magazine_issues ADD COLUMN editorial_team TEXT;");
  }
  if (!magColNames.has("description")) {
    db.exec("ALTER TABLE magazine_issues ADD COLUMN description TEXT;");
  }

  const projectColumns = db.prepare("PRAGMA table_info(projects)").all() as Array<{ name: string }>;
  const projectColNames = new Set(projectColumns.map((c) => c.name));
  if (!projectColNames.has("link")) {
    db.exec("ALTER TABLE projects ADD COLUMN link TEXT DEFAULT '';");
  }
  if (!projectColNames.has("link_text")) {
    db.exec("ALTER TABLE projects ADD COLUMN link_text TEXT DEFAULT '';");
  }

  const magCount = (db.prepare("SELECT COUNT(*) as count FROM magazine_issues").get() as { count: number }).count;
  if (magCount === 0) {
    const insertMag = db.prepare(
      "INSERT INTO magazine_issues (id, title, school_year, editorial_team, description, pdf_url, cover, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    insertMag.run(
      "revista-2025-2026",
      "Revista Cantacuzino - Glasul Nostru",
      "2025 - 2026",
      "Coordonatori: Prof. Elena Popescu, Prof. Radu Ionescu • Redactor-șef: Andrei Ionescu (clasa a XII-a A) • Redacție: Maria Radu, David Stan, Teodora Enache • Grafică și Tehnoredactare: Matei Dumitrescu",
      "Număr dedicat excelenței academice, proiectelor internaționale Erasmus+, creației literare a elevilor și interviurilor cu absolvenții noștri de succes.",
      "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf",
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80",
      0
    );
    insertMag.run(
      "revista-2024-2025",
      "Revista Cantacuzino - Ediție Festivă",
      "2024 - 2025",
      "Coordonator: Prof. Simona Marinescu • Redactor-șef: Ioana Dinu • Redacție: Clubul de Jurnalism Cantacuzino",
      "Ediție aniversară dedicată Zilelor Liceului Ion Cantacuzino, olimpiadelor județene și naționale și activităților de voluntariat.",
      "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf",
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80",
      1
    );
  }
}

function createDatabaseConnection() {
  ensureDataDirectory();

  const db = new Database(DB_PATH, {
    fileMustExist: false,
    timeout: 5000,
  });

  applyPragmas(db);
  ensureSchema(db);

  return db;
}

export function getDb() {
  if (!dbInstance) {
    dbInstance = createDatabaseConnection();
  }

  return dbInstance;
}

export function getDbPath() {
  return DB_PATH;
}

export function getMetadataValue(key: string) {
  const row = getDb()
    .prepare("SELECT value FROM metadata WHERE key = ?")
    .get(key) as { value: string } | undefined;

  return row?.value ?? null;
}

export function setMetadataValue(key: string, value: string) {
  getDb()
    .prepare(
      `
        INSERT INTO metadata (key, value)
        VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
      `
    )
    .run(key, value);
}

export function deleteMetadataValue(key: string) {
  getDb().prepare("DELETE FROM metadata WHERE key = ?").run(key);
}

