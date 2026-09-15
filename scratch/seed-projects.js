const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

// Ensure migration has run on this db instance
const projectColumns = db.prepare("PRAGMA table_info(projects)").all();
const colNames = new Set(projectColumns.map(c => c.name));
if (!colNames.has("has_gallery")) {
  db.exec("ALTER TABLE projects ADD COLUMN has_gallery INTEGER DEFAULT 0;");
}
if (!colNames.has("gallery_json")) {
  db.exec("ALTER TABLE projects ADD COLUMN gallery_json TEXT DEFAULT '[]';");
}

const project3RCode = {
  id: "project-3r-code-2019",
  slug: "3r-code-e-venimentul-nostru-meet-and-code-2019",
  title: "3R CODE - evenimentul nostru Meet And Code 2019",
  summary: "Eveniment de inițiere în programare creativă și tehnologie (Ozobot, Micro:bit, Scratch) aplicată în promovarea principiilor ecologice 3R (Reuse, Reduce, Recycle), finanțat prin Meet and Code susținut de SAP și Asociația Techsoup.",
  description: [
    "Evenimentul 3R Code s-a desfășurat în cadrul liceului nostru în zilele de 8 și 15 octombrie 2019. Evenimentul a fost finanțat cu ajutorul inițiativei Meet and Code susținută la nivel european de compania de software SAP. În România, inițiativa este coordonată de Asociația Techsoup. Aceasta susține evenimente de tehnologie și programare desfășurate în timpul Europe Code Week.",
    "La evenimentul nostru 3R Code au participat 40 de elevi de la clasele a IX-a A, a IX-a C, a IX-a D, a IX-a E, a XI-a A, a XI-a B, a XI-a E și a XI-a F. O parte dintre aceștia au avut și rol de voluntar, implicându-se activ în organizarea evenimentului: au realizat materialele de promovare (afișe, banner, ecusoane, flyere), au realizat fotografiile și filmulețele din timpul evenimentului, au promovat evenimentul în liceu, au fost mentori pentru colegii lor în cadrul atelierelor de lucru și au redactat articolul de prezentare.",
    "8 octombrie 2019: În prima zi a evenimentului 3R CODE au avut loc ateliere de programare – OZOBOT, MICRO:BIT și SCRATCH – în cadrul cărora elevii au fost inițiați în programarea creativă și susținuți să colaboreze și să lucreze în echipă. Înainte de începerea activităților, domnișoara profesor psiholog Mihaela Lungu ne-a provocat cu exerciții de cunoaștere pentru a sparge gheața. Invitatul nostru, Adrian Zamfir, programator la RoWeb și absolvent al liceului nostru, a vorbit despre parcursul profesional în IT și echilibrul între viața personală și profesională, oferind îndrumare în atelierele de lucru.",
    "15 octombrie 2019: A doua zi a evenimentului a fost dedicată prezentării proiectelor ce promovează principiile celor 3 R (Reuse, Reduce, Recycle). Doamna Mădălina Stolniceanu, manager de proiect la RoWeb, a vorbit despre cariera în IT și managementul de proiect. Marius Baltag, programator senior RoWeb, a prezentat imprimanta 3D, principiile ecologice și a realizat o demonstrație live de printare 3D. D-l profesor Ovidiu Barabancia a provocat elevii la o dezbatere privind impactul dezvoltării tehnologice asupra naturii.",
    "După discuții, elevii au prezentat creații din materiale reciclabile, site-uri web și jocuri interactive concepute pentru conștientizarea reciclării și protejării mediului. Mulțumim Asociației Părinților „Ion Cantacuzino”, invitaților de la RoWeb, profesorilor implicați (prof. Cătălina Enescu - coordonator, prof. Mihaela Lungu, prof. Daniela Ionică, prof. Laura Militaru, prof. Miralia Angelescu, prof. Mihai Teodoreci, prof. Ovidiu Barabancia) și partenerilor TechSoup și Meet and Code."
  ],
  image: "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/af1b042c-1cb8-428b-bb52-5701ddbeba54.jpeg",
  tags: [
    "Meet and Code",
    "3R Code",
    "Robotică",
    "Ecologie",
    "Scratch",
    "Micro:bit",
    "Ozobot"
  ],
  period: "Octombrie 2019",
  link: "https://meet-and-code.org/ro/ro/event-show/2754",
  linkText: "Vezi pe meet-and-code.org",
  hasGallery: true,
  gallery: [
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/af1b042c-1cb8-428b-bb52-5701ddbeba54.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/a5f78c8e-03a1-432d-96eb-811c793ff8dc.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/71ef1068-15a0-40ec-8d26-ae0e3e5b66d4.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/484b39dc-4b20-4e35-ae3b-a25ebce216d7.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/58f0003a-b8cb-4645-8bc6-91e779a55e14.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/54ef72d7-3932-421a-bc04-899533f81e91.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/052c3c6f-c6ce-4ca8-a0e2-6320150937a0.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/474aece7-fa70-435a-aa1f-4d33a9254d31.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/331a9dd4-3f1f-42cb-b169-7c8fa07da4eb.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/681df7b1-2856-4252-823b-01fcad3382fa.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/448d79a2-9b2f-4889-aa80-877717462194.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/409d6f6e-e931-4877-bb89-72c72b2269a9.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/393ad7a1-8d26-444f-b673-95c0c80ee98c.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/243e8ea0-e8f0-4fc7-bf84-754eb5f77894.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/165eb3ae-e565-4f49-b0d3-c35967ee3cb0.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/144b6c31-72f5-4017-802a-9cb0eb269389.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/055cbdbb-1349-43c3-ae33-ec9cf43f5509.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/26e4e049-37ea-4122-834c-d9c9b0eebcf6.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/9cf25595-365d-4f1d-aaeb-ca73f4d6d9c6.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/7c49156b-cb79-4eb1-9975-fc865ba6cf7e.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/6cb23190-e221-4204-9467-ee063462f40c.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/5fa45371-50e5-4e31-8f24-5d5d8a9e7011.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/5a342417-76b9-4366-9e90-c089f5bc30da.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/4b677a83-a9d5-4519-9eb1-ca18d098e945.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2019/10/3afbc40d-2b4f-4d64-9669-e075fae804f3.jpeg"
  ]
};

const projectITProMed = {
  id: "project-itpromed-2018",
  slug: "itpromed-eveniment-finantat-de-meet-and-code",
  title: "ITProMed - evenimentul nostru Meet and Code 2018",
  summary: "Eveniment inovator interdisciplinar finanțat prin Meet and Code / Europe Code Week, reunind elevi de liceu, elevi de la școala postliceală sanitară, profesori, medici și programatori pentru dezvoltarea de soluții digitale în domeniul medical.",
  description: [
    "O poveste frumoasă care s-a întâmplat în toamna anului 2018 la Liceul Teoretic „Ion Cantacuzino” din Pitești. Cu ocazia Europe Code Week 2018, am organizat evenimentul ITProMed, selectat și finanțat printre cele 1.100 de inițiative din 22 de țări prin programul european Meet and Code, susținut de SAP și Asociația TechSoup.",
    "Timp de două săptămâni am fost o comunitate unită: elevi de liceu pasionați de informatică, elevi de la școala postliceală sanitară, profesori, medici și instructori medicali, alături de programatori profesioniști. Ne-am întâlnit, am împărtășit idei și studii de caz din domeniul medical, am învățat tehnologii web moderne și am conceput prototipuri digitale funcționale menite să rezolve probleme reale din sistemul sanitar.",
    "Compania RoWeb Development s-a alăturat proiectului prin ateliere dedicate de design thinking, arhitectură software MVC (Model-View-Controller) și dezvoltare web în PHP susținute de Marius Baltag (Senior Software Developer) și Mădălina Stolniceanu (IT Project Manager). Elevii au format echipe interdisciplinare și au creat produse software pentru sănătate, evaluate de un juriu profesionist.",
    "Toate echipele au livrat produse viabile – de la site-uri de informare medicală și portaluri de programări clinice, până la aplicații complexe cu backend în PHP și MySQL. O apreciere deosebită a primit echipa formată exclusiv din fete, care a obținut premiul special pentru o platformă educativă interactivă despre corpul uman destinată copiilor.",
    "Proiectul a demonstrat impactul cooperării dintre liceu, școala postliceală sanitară și companiile locale de tehnologie (AMC PRO Software, RoWeb). Elevii au dezvoltat atât competențe avansate de programare și lucru în echipă, cât și încrederea că pot crea soluții cu impact direct în comunitate."
  ],
  image: "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/ITProMed-V4-fb-1.png",
  tags: [
    "Meet and Code",
    "ITProMed",
    "Sănătate",
    "Tehnologie",
    "Postliceală Sanitară",
    "Roweb",
    "PHP",
    "Inovație"
  ],
  period: "Octombrie 2018",
  link: "https://meet-and-code.org",
  linkText: "Platforma Meet and Code",
  hasGallery: true,
  gallery: [
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-6-1.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-89.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-90.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-91.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-13-1.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-43.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-59.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-22-1.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-39.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-75.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-67.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-55.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-73.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-77.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-79.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-84.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-86.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-94.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-88.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-97.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-100.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-109.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-112.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-08-10-2018-113.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-11-10-2018-roweb-2.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-joi-11-10-2018-4-1.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-joi-11-10-2018-6-1.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-joi-11-10-2018-10-1.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-joi-11-10-2018-25-1.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-joi-11-10-2018-27-1.jpg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-63.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-49.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-50.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-51.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-54.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-56.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-57.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-58.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-59.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-4.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-7.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-38.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-11.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-15.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-41.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-43.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-juriu-prezentari-12.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-45.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/itpromed-19-10-2018-juriu-prezentari-1.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/WhatsApp-Image-2018-10-22-at-12.36.50.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/WhatsApp-Image-2018-10-22-at-12.36.51-3.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/WhatsApp-Image-2018-10-22-at-12.36.51-4.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/WhatsApp-Image-2018-10-22-at-12.36.52-1.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/WhatsApp-Image-2018-10-22-at-12.36.52.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/WhatsApp-Image-2018-10-22-at-12.36.52-2.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/WhatsApp-Image-2018-10-22-at-12.36.52-3.jpeg",
    "https://liceulteoreticioncantacuzino.ro/wp/wp-content/uploads/2018/10/WhatsApp-Image-2018-10-22-at-12.36.52-4.jpeg"
  ]
};

// 1. Read existing from SQLite
const existingProjects = db.prepare("SELECT * FROM projects ORDER BY sort_order ASC").all();
console.log("Current projects in DB:", existingProjects.length);

const upsertProject = (p, orderIndex) => {
  const existing = db.prepare("SELECT id FROM projects WHERE slug = ?").get(p.slug);
  if (existing) {
    console.log(`Updating ${p.slug} in SQLite...`);
    db.prepare(`
      UPDATE projects SET
        title = ?,
        summary = ?,
        description_json = ?,
        image = ?,
        tags_json = ?,
        period = ?,
        link = ?,
        link_text = ?,
        has_gallery = ?,
        gallery_json = ?,
        sort_order = ?
      WHERE slug = ?
    `).run(
      p.title,
      p.summary,
      JSON.stringify(p.description),
      p.image,
      JSON.stringify(p.tags),
      p.period,
      p.link,
      p.linkText,
      p.hasGallery ? 1 : 0,
      JSON.stringify(p.gallery),
      orderIndex,
      p.slug
    );
  } else {
    console.log(`Inserting ${p.slug} in SQLite...`);
    db.prepare(`
      INSERT INTO projects (
        id, slug, title, summary, description_json, image, tags_json, period, link, link_text, has_gallery, gallery_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      p.id,
      p.slug,
      p.title,
      p.summary,
      JSON.stringify(p.description),
      p.image,
      JSON.stringify(p.tags),
      p.period,
      p.link,
      p.linkText,
      p.hasGallery ? 1 : 0,
      JSON.stringify(p.gallery),
      orderIndex
    );
  }
};

// Get max sort order
const count = (db.prepare("SELECT COUNT(*) as c FROM projects WHERE slug NOT IN (?, ?)").get(project3RCode.slug, projectITProMed.slug)).c;
upsertProject(project3RCode, count);
upsertProject(projectITProMed, count + 1);

// 2. Fetch full list from SQLite now
const allDbProjects = db.prepare(`
  SELECT id, slug, title, summary, description_json, image, tags_json, period, link, link_text, has_gallery, gallery_json
  FROM projects ORDER BY sort_order ASC
`).all().map(r => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  summary: r.summary,
  description: JSON.parse(r.description_json || '[]'),
  image: r.image,
  tags: JSON.parse(r.tags_json || '[]'),
  period: r.period,
  link: r.link || '',
  linkText: r.link_text || '',
  hasGallery: r.has_gallery === 1,
  gallery: JSON.parse(r.gallery_json || '[]'),
}));

console.log("Total projects now:", allDbProjects.length);

// 3. Write back to public/admin-data/projects.json and data/temp/projects.json
const jsonPaths = [
  path.join(__dirname, '..', 'public', 'admin-data', 'projects.json'),
  path.join(__dirname, '..', 'data', 'temp', 'projects.json')
];

for (const p of jsonPaths) {
  fs.writeFileSync(p, JSON.stringify(allDbProjects, null, 2), 'utf8');
  console.log("Wrote JSON to", p);
}

console.log("Done seeding projects!");
