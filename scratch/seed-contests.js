const fs = require('fs');
const Database = require('better-sqlite3');

const resultsPath = './public/admin-data/results.json';
const resultsData = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));

const enrichedContestResults = [
  {
    id: "contest-2026-1",
    year: 2026,
    contestName: "Concursul Național de Prim Ajutor „Sanitarii Pricepuți”",
    discipline: "Sănătate & Asistență Medicală",
    stage: "Etapa Județeană",
    award: "Premiul I",
    student: "Echipa Liceului (clasele X - XI)",
    mentor: "Prof. Dr. Elena Marinescu",
    details: "Calificare la etapa națională cu punctaj maxim la proba practică de resuscitare și intervenție rapidă.",
    promoted: "Premiul I",
    countyAverage: "Etapa Județeană",
    specializare: "Sănătate & Asistență Medicală"
  },
  {
    id: "contest-2026-2",
    year: 2026,
    contestName: "Olimpiada de Informatică Aplicată (AcadNet)",
    discipline: "Informatică & TIC",
    stage: "Etapa Județeană",
    award: "Premiul II",
    student: "Radu Alexandru (clasa a XI-a A)",
    mentor: "Prof. Cristian Popa",
    details: "Secțiunea Rețele de Calculatoare și Tehnologii Web.",
    promoted: "Premiul II",
    countyAverage: "Etapa Județeană",
    specializare: "Informatică & TIC"
  },
  {
    id: "contest-2025-1",
    year: 2025,
    contestName: "Olimpiada Națională de Biologie",
    discipline: "Biologie",
    stage: "Etapa Națională",
    award: "Mențiune",
    student: "Andreea Stoica (clasa a XII-a B)",
    mentor: "Prof. Carmen Ionescu",
    details: "Rezultat meritoriu la proba teoretică și practică de laborator.",
    promoted: "Mențiune",
    countyAverage: "Etapa Națională",
    specializare: "Biologie"
  },
  {
    id: "contest-2025-2",
    year: 2025,
    contestName: "Concursul Național STEM Meet and Code",
    discipline: "Robotică & STEM",
    stage: "Etapa Națională",
    award: "Premiul I",
    student: "Echipa 3R Code Cantacuzino",
    mentor: "Prof. Mihaela Dumitrescu",
    details: "Proiect interdisciplinar de robotică educațională și reciclare inteligentă cu microcontrolere Micro:bit și senzori IoT.",
    promoted: "Premiul I",
    countyAverage: "Etapa Națională",
    specializare: "Robotică & STEM"
  },
  {
    id: "contest-2025-3",
    year: 2025,
    contestName: "Olimpiada de Științe Socio-Umane (Psihologie)",
    discipline: "Științe Socio-Umane",
    stage: "Etapa Județeană",
    award: "Premiul II",
    student: "Maria Dobre & Ioana Vasile (clasa a XI-a C)",
    mentor: "Prof. Simona Teodorescu",
    details: "Eseu de cercetare privind inteligența emoțională în mediul școlar preuniversitar.",
    promoted: "Premiul II",
    countyAverage: "Etapa Județeană",
    specializare: "Științe Socio-Umane"
  },
  {
    id: "contest-2024-1",
    year: 2024,
    contestName: "Olimpiada Națională de Limba și Literatura Română",
    discipline: "Limba și Literatura Română",
    stage: "Etapa Județeană",
    award: "Premiul III",
    student: "Teodora Enache (clasa a X-a B)",
    mentor: "Prof. Anca Mihăilescu",
    details: "Analiză comparativă și creativitate lingvistică.",
    promoted: "Premiul III",
    countyAverage: "Etapa Județeană",
    specializare: "Limba și Literatura Română"
  },
  {
    id: "contest-2024-2",
    year: 2024,
    contestName: "Campionatul Județean Școlar de Volei Licee",
    discipline: "Educație Fizică și Sport",
    stage: "Etapa Județeană",
    award: "Locul I",
    student: "Echipa de Volei Fete Cantacuzino",
    mentor: "Prof. Gabriel Stanciu",
    details: "Locul I pe județul Argeș și calificare la faza regională.",
    promoted: "Locul I",
    countyAverage: "Etapa Județeană",
    specializare: "Educație Fizică și Sport"
  }
];

resultsData.contestResults = enrichedContestResults;
fs.writeFileSync(resultsPath, JSON.stringify(resultsData, null, 2), 'utf8');
if (fs.existsSync('./data/temp/results.json')) {
  fs.writeFileSync('./data/temp/results.json', JSON.stringify(resultsData, null, 2), 'utf8');
}
console.log('Updated results.json with enriched contests');

// Update SQLite
const db = new Database('./data/db.sqlite');

// Ensure columns exist
const cols = db.prepare("PRAGMA table_info(results_entries)").all().map(c => c.name);
if (!cols.includes("contest_name")) {
  db.exec(`
    ALTER TABLE results_entries ADD COLUMN contest_name TEXT;
    ALTER TABLE results_entries ADD COLUMN discipline TEXT;
    ALTER TABLE results_entries ADD COLUMN stage TEXT;
    ALTER TABLE results_entries ADD COLUMN award TEXT;
    ALTER TABLE results_entries ADD COLUMN student TEXT;
    ALTER TABLE results_entries ADD COLUMN mentor TEXT;
  `);
}

// Delete existing contest group and re-insert
db.prepare("DELETE FROM results_entries WHERE result_group = 'contest'").run();

const insert = db.prepare(`
  INSERT INTO results_entries (
    result_group, sort_order, id, year, promoted, county_average, details,
    romana, mate, proba3, medie, specializare, admitted_count,
    contest_name, discipline, stage, award, student, mentor
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

enrichedContestResults.forEach((c, idx) => {
  insert.run(
    'contest',
    idx,
    c.id,
    c.year,
    c.award,
    c.stage,
    c.contestName,
    null, null, null, null,
    c.discipline,
    null,
    c.contestName,
    c.discipline,
    c.stage,
    c.award,
    c.student,
    c.mentor
  );
});

console.log('Seeded', enrichedContestResults.length, 'contest entries in SQLite');
