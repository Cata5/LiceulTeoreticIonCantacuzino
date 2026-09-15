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
      has_gallery INTEGER DEFAULT 0,
      gallery_json TEXT DEFAULT '[]',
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
      romana TEXT,
      mate TEXT,
      proba3 TEXT,
      medie TEXT,
      specializare TEXT,
      contest_name TEXT,
      discipline TEXT,
      stage TEXT,
      award TEXT,
      student TEXT,
      mentor TEXT,
      PRIMARY KEY (result_group, sort_order)
    );

    CREATE TABLE IF NOT EXISTS results_specializari (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS results_custom_sections (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT,
      year INTEGER NOT NULL DEFAULT 2025,
      type TEXT NOT NULL DEFAULT 'bac',
      sort_order INTEGER NOT NULL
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
  if (!projectColNames.has("has_gallery")) {
    db.exec("ALTER TABLE projects ADD COLUMN has_gallery INTEGER DEFAULT 0;");
  }
  if (!projectColNames.has("gallery_json")) {
    db.exec("ALTER TABLE projects ADD COLUMN gallery_json TEXT DEFAULT '[]';");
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

  // Create custom_pages table if not exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS custom_pages (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      hero_type TEXT NOT NULL DEFAULT 'standard',
      hero_image TEXT DEFAULT '',
      badge TEXT DEFAULT '',
      blocks_json TEXT NOT NULL DEFAULT '[]',
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_custom_pages_sort_order ON custom_pages(sort_order);
    CREATE INDEX IF NOT EXISTS idx_custom_pages_slug ON custom_pages(slug);
  `);

  const customPagesCount = (
    db.prepare("SELECT COUNT(*) as count FROM custom_pages").get() as { count: number }
  ).count;

  if (customPagesCount === 0) {
    const insertCustomPage = db.prepare(`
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
    `);

    const parteneriateBlocks = [
      {
        id: "block-part-1",
        type: "split_media",
        data: {
          title: "Conexiuni reale pentru viitorul elevilor",
          description:
            "Liceul Teoretic „Ion Cantacuzino” dezvoltă parteneriate strategice cu universități de prestigiu, companii de tehnologie, spitale și asociații non-guvernamentale, oferind elevilor acces la ateliere practice, vizite de studiu și orientare profesională aplicată.",
          mediaUrl:
            "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80",
          mediaAlt: "Elevi și profesori în activități de colaborare",
          mediaPosition: "right",
          buttonText: "Vezi oferta educațională",
          buttonLink: "/oferta-educationala",
        },
      },
      {
        id: "block-part-2",
        type: "cards_grid",
        data: {
          title: "Direcțiile noastre de parteneriat",
          columns: 3,
          cards: [
            {
              id: "card-1",
              title: "Parteneriate Academice",
              description:
                "Colaborări cu centre universitare pentru acces la laboratoare moderne, cursuri introductive și conferințe științifice.",
              icon: "GraduationCap",
              link: "/orientare",
              linkText: "Află detalii",
            },
            {
              id: "card-2",
              title: "Mediul Economic & Tehnologie",
              description:
                "Stagii de observare, vizite în companii IT și industriale, ateliere practice STEM și robotică.",
              icon: "Sparkles",
              link: "/smartlab",
              linkText: "Descoperă SmartLab",
            },
            {
              id: "card-3",
              title: "Comunitate & Voluntariat",
              description:
                "Proiecte ecologice, campanii umanitare și activități de protejare a sănătății publice în Pitești și județul Argeș.",
              icon: "HeartHandshake",
              link: "/extrascolare",
              linkText: "Vezi activitățile",
            },
          ],
        },
      },
      {
        id: "block-part-3",
        type: "callout",
        data: {
          type: "info",
          title: "Doriți să deveniți partener educațional?",
          message:
            "Instituțiile de învățământ superior, companiile și organizațiile civice interesate de acorduri de colaborare sunt invitate să ne contacteze direct la secretariatul liceului sau prin formularul de contact.",
        },
      },
      {
        id: "block-part-4",
        type: "cta",
        data: {
          title: "Construim împreună viitorul elevilor noștri",
          description:
            "Fiecare parteneriat adaugă valoare experienței educaționale oferite elevilor de la Liceul Teoretic „Ion Cantacuzino”.",
          primaryButtonText: "Inițiază un parteneriat",
          primaryButtonLink: "/contact",
          secondaryButtonText: "Explorează proiectele liceului",
          secondaryButtonLink: "/proiecte",
        },
      },
    ];

    insertCustomPage.run(
      "page-parteneriate",
      "parteneriate",
      "Parteneriate & Comunitate",
      "Colaborările Liceului Teoretic „Ion Cantacuzino” cu universități, mediul economic, ONG-uri și comunitatea locală.",
      "banner",
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1600&q=80",
      "Comunitate & Cooperare",
      JSON.stringify(parteneriateBlocks),
      1,
      0
    );

    const regulamenteBlocks = [
      {
        id: "block-reg-1",
        type: "callout",
        data: {
          type: "tip",
          title: "Cadru normativ oficial",
          message:
            "Regulamentele prezentate sunt aprobate de Consiliul de Administrație al Liceului Teoretic „Ion Cantacuzino” și sunt obligatorii pentru toți elevii, cadrele didactice și personalul auxiliar.",
        },
      },
      {
        id: "block-reg-2",
        type: "accordion",
        data: {
          title: "Norme principale de conduită și organizare",
          items: [
            {
              id: "acc-1",
              title: "1. Drepturile și libertățile elevilor",
              content:
                "Elevii beneficiază de dreptul la educație gratuită, respectarea demnității umane, libertatea de exprimare în limite legale, acces la biblioteca școlară, consiliere psihopedagogică și participare activă în consiliul elevilor.",
            },
            {
              id: "acc-2",
              title: "2. Îndatoriri și norme de disciplină școlară",
              content:
                "Frecventarea cursurilor conform orarului, ținută decentă și curată, păstrarea integrității bunurilor școlii, respect reciproc față de colegi și profesori și respectarea regulilor de igienă și securitate.",
            },
            {
              id: "acc-3",
              title: "3. Procedura de motivare a absențelor",
              content:
                "Motivarea absențelor se realizează în termen de maxim 7 zile de la reluarea activității școlare, pe baza adeverinței medicale eliberate de medicul de familie sau a cererii scrise din partea părintelui/tutorelui legal (în limita a 40 de ore pe an școlar).",
            },
          ],
        },
      },
      {
        id: "block-reg-3",
        type: "documents",
        data: {
          title: "Documente și proceduri oficiale descărcabile",
          documents: [
            {
              id: "doc-reg-1",
              title: "Regulamentul de Ordine Interioară (ROI) – An școlar 2025-2026",
              fileUrl: "/documents/cerere-inscriere.pdf",
              fileType: "PDF",
              fileSize: "1.8 MB",
            },
            {
              id: "doc-reg-2",
              title: "Regulamentul de Organizare și Funcționare (ROFUIP)",
              fileUrl: "/documents/cerere-inscriere.pdf",
              fileType: "PDF",
              fileSize: "2.4 MB",
            },
            {
              id: "doc-reg-3",
              title: "Procedură operațională privind siguranța elevilor în incinta școlii",
              fileUrl: "/documents/cerere-inscriere.pdf",
              fileType: "PDF",
              fileSize: "680 KB",
            },
          ],
        },
      },
    ];

    insertCustomPage.run(
      "page-regulamente",
      "regulamente",
      "Regulamente Școlare & Proceduri",
      "Documentele de organizare internă, drepturile și îndatoririle elevilor, codul de conduită și procedurile specifice ale liceului.",
      "standard",
      "",
      "Cadru Legal & Organizare",
      JSON.stringify(regulamenteBlocks),
      1,
      1
    );
  }

  // Ensure results_entries has student examination columns
  const resColumns = db.prepare("PRAGMA table_info(results_entries)").all() as Array<{ name: string }>;
  const resColNames = new Set(resColumns.map((c) => c.name));

  if (!resColNames.has("romana")) {
    db.exec(`
      ALTER TABLE results_entries ADD COLUMN romana TEXT;
      ALTER TABLE results_entries ADD COLUMN mate TEXT;
      ALTER TABLE results_entries ADD COLUMN proba3 TEXT;
      ALTER TABLE results_entries ADD COLUMN medie TEXT;
      ALTER TABLE results_entries ADD COLUMN specializare TEXT;
    `);
  }

  // Istoric agregat: numar de elevi admisi pe specializare/an (fara note individuale)
  if (!resColNames.has("admitted_count")) {
    db.exec(`
      ALTER TABLE results_entries ADD COLUMN admitted_count INTEGER;
    `);
  }

  // Câmpuri specifice Olimpiade & Concursuri Școlare
  if (!resColNames.has("contest_name")) {
    db.exec(`
      ALTER TABLE results_entries ADD COLUMN contest_name TEXT;
      ALTER TABLE results_entries ADD COLUMN discipline TEXT;
      ALTER TABLE results_entries ADD COLUMN stage TEXT;
      ALTER TABLE results_entries ADD COLUMN award TEXT;
      ALTER TABLE results_entries ADD COLUMN student TEXT;
      ALTER TABLE results_entries ADD COLUMN mentor TEXT;
    `);
  }

  // Create results_specializari table if not exists during migration
  db.exec(`
    CREATE TABLE IF NOT EXISTS results_specializari (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      sort_order INTEGER NOT NULL
    );
  `);

  // Seed default specializari if table is empty
  const specCount = (
    db.prepare("SELECT COUNT(*) as count FROM results_specializari").get() as { count: number }
  ).count;

  if (specCount === 0) {
    const insertSpec = db.prepare("INSERT INTO results_specializari (id, name, sort_order) VALUES (?, ?, ?)");
    const defaultSpecs = [
      "Matematică-Informatică",
      "Științe ale Naturii",
      "Filologie",
      "Științe Sociale",
    ];
    defaultSpecs.forEach((name, idx) => {
      insertSpec.run(`spec-${idx + 1}`, name, idx);
    });
  }

  // Update any old fake specializare strings in existing entries
  db.prepare("UPDATE results_entries SET specializare = 'Matematică-Informatică' WHERE specializare LIKE '%Bilingv%' OR specializare IS NULL").run();

  // Create results_custom_sections table if not exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS results_custom_sections (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT,
      year INTEGER NOT NULL DEFAULT 2025,
      type TEXT NOT NULL DEFAULT 'bac',
      sort_order INTEGER NOT NULL
    );
  `);

  const customSecCount = (
    db.prepare("SELECT COUNT(*) as count FROM results_custom_sections").get() as { count: number }
  ).count;

  if (customSecCount === 0) {
    db.prepare(`
      INSERT INTO results_custom_sections (id, slug, title, description, year, type, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      "simulare-bac",
      "simulare-bac",
      "Simulare Examen Bacalaureat",
      "Rezultatele înregistrate la simularea județeană a probelor scrise ale Examenului de Bacalaureat.",
      2025,
      "bac",
      0
    );

    const insertCustomEntry = db.prepare(`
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
        specializare
      )
      VALUES (?, ?, ?, 2025, ?, '84.2%', 'Reușit', ?, ?, ?, ?, ?)
    `);

    const simStudents = [
      { id: "SIM-BAC-01", romana: "9.40", mate: "9.80", proba3: "9.70", medie: "9.63", specializare: "Matematică-Informatică" },
      { id: "SIM-BAC-02", romana: "9.20", mate: "9.60", proba3: "9.50", medie: "9.43", specializare: "Științe ale Naturii" },
      { id: "SIM-BAC-03", romana: "9.60", mate: "9.10", proba3: "9.30", medie: "9.33", specializare: "Filologie" },
      { id: "SIM-BAC-04", romana: "9.10", mate: "9.30", proba3: "9.20", medie: "9.20", specializare: "Științe Sociale" },
    ];

    simStudents.forEach((st, idx) => {
      insertCustomEntry.run("custom_simulare-bac", idx, st.id, st.medie, st.romana, st.mate, st.proba3, st.medie, st.specializare);
    });
  }

  // Check if we need to seed student records for BAC and Admitere
  const bacHasStudentData = (
    db.prepare("SELECT COUNT(*) as count FROM results_entries WHERE result_group = 'bac' AND romana IS NOT NULL").get() as { count: number }
  ).count;

  if (bacHasStudentData === 0) {
    db.prepare("DELETE FROM results_entries WHERE result_group = 'bac'").run();

    const insertBac = db.prepare(`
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
        specializare
      )
      VALUES ('bac', ?, ?, 2025, ?, '88.4%', 'Reușit', ?, ?, ?, ?, ?)
    `);

    const bacStudents = [
      { id: "CANT-BAC-01", romana: "9.70", mate: "9.90", proba3: "10.00", medie: "9.86", specializare: "Matematică-Informatică" },
      { id: "CANT-BAC-02", romana: "9.55", mate: "10.00", proba3: "9.85", medie: "9.80", specializare: "Științe ale Naturii" },
      { id: "CANT-BAC-03", romana: "9.80", mate: "9.60", proba3: "9.70", medie: "9.70", specializare: "Filologie" },
      { id: "CANT-BAC-04", romana: "9.40", mate: "9.75", proba3: "9.90", medie: "9.68", specializare: "Științe Sociale" },
      { id: "CANT-BAC-05", romana: "9.60", mate: "9.50", proba3: "9.80", medie: "9.63", specializare: "Matematică-Informatică" },
      { id: "CANT-BAC-06", romana: "9.25", mate: "9.80", proba3: "9.70", medie: "9.58", specializare: "Științe ale Naturii" },
      { id: "CANT-BAC-07", romana: "9.50", mate: "9.40", proba3: "9.65", medie: "9.51", specializare: "Filologie" },
      { id: "CANT-BAC-08", romana: "9.30", mate: "9.55", proba3: "9.60", medie: "9.48", specializare: "Științe Sociale" },
      { id: "CANT-BAC-09", romana: "9.15", mate: "9.60", proba3: "9.50", medie: "9.41", specializare: "Matematică-Informatică" },
      { id: "CANT-BAC-10", romana: "9.40", mate: "9.20", proba3: "9.55", medie: "9.38", specializare: "Științe ale Naturii" },
      { id: "CANT-BAC-11", romana: "9.05", mate: "9.50", proba3: "9.45", medie: "9.33", specializare: "Filologie" },
      { id: "CANT-BAC-12", romana: "9.10", mate: "9.30", proba3: "9.40", medie: "9.26", specializare: "Științe ale Naturii" },
    ];

    bacStudents.forEach((st, idx) => {
      insertBac.run(idx, st.id, st.medie, st.romana, st.mate, st.proba3, st.medie, st.specializare);
    });
  }

  const admHasStudentData = (
    db.prepare("SELECT COUNT(*) as count FROM results_entries WHERE result_group = 'admitere' AND romana IS NOT NULL").get() as { count: number }
  ).count;

  if (admHasStudentData === 0) {
    db.prepare("DELETE FROM results_entries WHERE result_group = 'admitere'").run();

    const insertAdm = db.prepare(`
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
        specializare
      )
      VALUES ('admitere', ?, ?, 2025, ?, '8.45', 'Admis', ?, ?, '', ?, ?)
    `);

    const admStudents = [
      { id: "CANT-ADM-01", romana: "9.80", mate: "10.00", medie: "9.90", specializare: "Matematică-Informatică" },
      { id: "CANT-ADM-02", romana: "9.65", mate: "9.90", medie: "9.77", specializare: "Științe ale Naturii" },
      { id: "CANT-ADM-03", romana: "9.80", mate: "9.65", medie: "9.72", specializare: "Filologie" },
      { id: "CANT-ADM-04", romana: "9.50", mate: "9.80", medie: "9.65", specializare: "Științe Sociale" },
      { id: "CANT-ADM-05", romana: "9.60", mate: "9.60", medie: "9.60", specializare: "Matematică-Informatică" },
      { id: "CANT-ADM-06", romana: "9.40", mate: "9.70", medie: "9.55", specializare: "Științe ale Naturii" },
      { id: "CANT-ADM-07", romana: "9.35", mate: "9.60", medie: "9.47", specializare: "Filologie" },
      { id: "CANT-ADM-08", romana: "9.50", mate: "9.35", medie: "9.42", specializare: "Științe Sociale" },
      { id: "CANT-ADM-09", romana: "9.25", mate: "9.50", medie: "9.37", specializare: "Matematică-Informatică" },
      { id: "CANT-ADM-10", romana: "9.30", mate: "9.30", medie: "9.30", specializare: "Științe ale Naturii" },
      { id: "CANT-ADM-11", romana: "9.10", mate: "9.40", medie: "9.25", specializare: "Filologie" },
      { id: "CANT-ADM-12", romana: "9.05", mate: "9.25", medie: "9.15", specializare: "Științe ale Naturii" },
    ];

    admStudents.forEach((st, idx) => {
      insertAdm.run(idx, st.id, st.medie, st.romana, st.mate, st.medie, st.specializare);
    });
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

