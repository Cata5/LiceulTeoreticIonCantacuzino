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
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS magazine_issues (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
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
  `);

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

