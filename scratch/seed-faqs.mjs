import Database from "better-sqlite3";

const db = new Database("data/db.sqlite");

db.exec(`
  CREATE TABLE IF NOT EXISTS faqs (
    id TEXT PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    sort_order INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_faqs_sort_order ON faqs(sort_order);
`);

const count = db.prepare("SELECT COUNT(*) as c FROM faqs").get().c;
console.log("Current faqs count:", count);

if (count === 0) {
  const faqs = [
    {
      id: "faq-1",
      question: "Care sunt actele necesare pentru înscrierea în clasa a IX-a de liceu?",
      answer:
        "Dosarul de înscriere cuprinde: cererea tip de înscriere, certificatul de naștere al elevului (copie certificată conform cu originalul), cartea de identitate a elevului (unde este cazul) și a părinților/tutorilor legali, adeverința cu notele și media de admitere/Evaluare Națională, foaia matricolă pentru clasele V–VIII și fișa medicală cu istoricul vaccinărilor.",
      category: "Admitere",
      sort_order: 0,
    },
    {
      id: "faq-2",
      question: "Cum se organizează admiterea la Școala Postliceală Sanitară (calificările AMG și AMF)?",
      answer:
        "Admiterea la Școala Postliceală Sanitară se desfășoară conform metodologiei Ministerului Educației: pe bază de dosar pentru locurile cu taxă și prin concurs de selecție (test grilă) pentru locurile finanțate de la buget. Se pot înscrie absolvenți de liceu cu sau fără diplomă de bacalaureat.",
      category: "Postliceală",
      sort_order: 1,
    },
    {
      id: "faq-3",
      question: "Care este procedura de transfer a unui elev la Liceul Teoretic „Ion Cantacuzino”?",
      answer:
        "Cererile de transfer se depun la secretariat în perioadele intersemestriale sau în vacanța de vară. Transferul este condiționat de existența locurilor libere în clasa dorită, obținerea unei medii cel puțin egale cu a ultimului promovat din clasa respectivă și promovarea eventualelor examene de diferență, cu avizul Consiliului de Administrație.",
      category: "Secretariat",
      sort_order: 2,
    },
    {
      id: "faq-4",
      question: "Unde pot consulta orarul claselor și calendarul examenelor naționale?",
      answer:
        "Orarul școlar este disponibil în timp real în secțiunea Orar a site-ului, cu filtrare rapidă după clasă, zi și interval orar. De asemenea, calendarele oficiale pentru Examenul de Bacalaureat și Certificarea Competențelor Profesionale sunt actualizate la Noutăți și în secțiunea Documente.",
      category: "Cursuri",
      sort_order: 3,
    },
    {
      id: "faq-5",
      question: "Cum pot solicita o adeverință de elev sau o foaie matricolă de la secretariat?",
      answer:
        "Cererile pentru eliberarea adeverințelor de studii sau a duplicatelor de acte pot fi depuse direct la secretariatul liceului în timpul programului cu publicul (Luni – Joi: 10:00 – 14:00) sau pot fi solicitate pe adresa oficială de email: liceulteoreticioncantacuzino@yahoo.com.",
      category: "Secretariat",
      sort_order: 4,
    },
    {
      id: "faq-6",
      question: "Ce oportunități și dotări moderne oferă laboratorul inteligent SmartLab?",
      answer:
        "SmartLab este dotat cu tehnologii avansate pentru educația digitală și STEM: ecrane interactive, roboți educaționali programabili, imprimante și scanere 3D, căști VR pentru explorare anatomică și științifică, precum și kituri de senzori și automatizări pentru pregătirea practică a elevilor.",
      category: "Facilități",
      sort_order: 5,
    },
  ];

  const ins = db.prepare(
    "INSERT INTO faqs (id, question, answer, category, sort_order) VALUES (?, ?, ?, ?, ?)"
  );
  for (const f of faqs) {
    ins.run(f.id, f.question, f.answer, f.category, f.sort_order);
  }
  console.log("Seeded", faqs.length, "faqs into sqlite");
}
