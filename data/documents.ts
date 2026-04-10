export const documents = [
  {
    title: "Regulament intern 2025-2026",
    href: "#",
    type: "PDF"
  },
  {
    title: "Calendar scolar 2025-2026",
    href: "#",
    type: "PDF"
  },
  {
    title: "Cerere bursa sociala",
    href: "#",
    type: "DOCX"
  },
  {
    title: "Cerere transfer elev",
    href: "#",
    type: "DOCX"
  },
  {
    title: "Metodologie evaluare interna",
    href: "#",
    type: "PDF"
  }
] as const;

export const magazineIssues = [
  {
    id: "revista-2026",
    title: "Revista Liceului - Editia Primavara 2026",
    pdfUrl: "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf",
    cover:
      "https://images.unsplash.com/photo-1455885666463-9c4b7fe27a8e?auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: "revista-2025",
    title: "Revista Liceului - Editia Toamna 2025",
    pdfUrl: "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf",
    cover:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80"
  }
] as const;

export const scheduleBlocks = [
  {
    interval: "08:00 - 08:50",
    note: "Ora 1"
  },
  {
    interval: "09:00 - 09:50",
    note: "Ora 2"
  },
  {
    interval: "10:00 - 10:50",
    note: "Ora 3"
  },
  {
    interval: "11:10 - 12:00",
    note: "Ora 4"
  },
  {
    interval: "12:10 - 13:00",
    note: "Ora 5"
  },
  {
    interval: "13:10 - 14:00",
    note: "Ora 6"
  }
] as const;
