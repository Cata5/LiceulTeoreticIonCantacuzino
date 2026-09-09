import Database from "better-sqlite3";

const db = new Database("data/db.sqlite");

const settingsColumns = db.prepare("PRAGMA table_info(settings)").all();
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

db.prepare(`
  UPDATE settings 
  SET contact_schedule_secretariat = 'Luni – Vineri: 08:00 – 16:00', 
      contact_schedule_audiente = 'Marți & Joi: 11:00 – 13:00', 
      contact_schedule_public = 'Luni – Joi: 10:00 – 14:00 (Eliberare acte & adeverințe)' 
  WHERE contact_schedule_secretariat IS NULL
`).run();

console.log("Settings columns added and schedule set successfully.");
