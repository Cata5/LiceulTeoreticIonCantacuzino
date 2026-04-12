import type {
  ClassItem,
  DocumentsData,
  GalleryItem,
  NewsArticle,
  PagesData,
  ProjectItem,
  ResultsData,
  TeacherItem,
} from "@/lib/types";
import { readEntitySync } from "@/lib/server/content-store";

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
  return [...allNews].sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

const documentsFallback: DocumentsData = {
  documents: [],
  magazineIssues: [],
  scheduleBlocks: [],
};

const resultsFallback: ResultsData = {
  bacResults: [],
  admitereResults: [],
  contestResults: [],
};

const pagesFallback: PagesData = {
  home: {
    hero: {
      badge: "Educație modernă în Pitești",
      title: "Liceul Teoretic Ion Cantacuzino",
      tagline: "--Ion Cantacuzino--",
      tagline: "--Ion Cantacuzino--",
      description:
        "Fii precum o stea, avand propria ta lege si propria ta traiectorie. Descoperă oferta educațională, proiectele și noutățile comunității noastre.",
      image: "/images/liceu1_1.jpg",
      alt: "Clădirea Liceului Teoretic Ion Cantacuzino",
    },
    aboutOverview: {
      title: "Despre noi",
      subtitle:
        "Exploreaza rapid cele mai importante sectiuni despre liceu, activitati si resurse pentru elevi si parinti.",
      image: "/images/nurse1_1.jpg",
      alt: "Elevi și activități din liceu",
    },
    stats: [
      {
        id: "stat-1",
        label: "Elevi",
        value: "1,200+",
      },
      {
        id: "stat-2",
        label: "Profesori",
        value: "80+",
      },
      {
        id: "stat-3",
        label: "Promovabilitate BAC",
        value: "91%",
      },
      {
        id: "stat-4",
        label: "Proiecte active",
        value: "15",
      },
    ],
  },
  contact: {
    title: "Contact",
    description:
      "Ne poti contacta telefonic, prin email sau direct la sediul liceului.",
    image: "/images/ion-cantacuzino.png",
    alt: "Sigla Liceului Teoretic Ion Cantacuzino",
  },
  ofertaEducationala: {
    title: "Ofertă educațională",
    description: "Alege traseul educațional potrivit: liceu sau postliceală.",
    image: "/images/liceu1_1.jpg",
    alt: "Clădirea Liceului Teoretic Ion Cantacuzino",
  },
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
  return safeReadEntity<ProjectItem[]>("projects", []);
}

export function getProjectBySlug(slug: string) {
  return getAllProjects().find((item) => item.slug === slug);
}

export function getAllClasses() {
  return safeReadEntity<ClassItem[]>("classes", []);
}

export function getClassBySlug(slug: string) {
  return getAllClasses().find((item) => item.slug === slug);
}

export function getAllTeachers() {
  return safeReadEntity<TeacherItem[]>("teachers", []);
}

export function getAllGallery() {
  return safeReadEntity<GalleryItem[]>("gallery", []);
}

export function getDocumentsData() {
  return safeReadEntity<DocumentsData>("documents", documentsFallback);
}

export function getDocuments() {
  return getDocumentsData().documents;
}

export function getMagazineIssues() {
  return getDocumentsData().magazineIssues;
}

export function getScheduleBlocks() {
  return getDocumentsData().scheduleBlocks;
}

export function getResultsData() {
  return safeReadEntity<ResultsData>("results", resultsFallback);
}

export function getBacResults() {
  return getResultsData().bacResults;
}

export function getAdmitereResults() {
  return getResultsData().admitereResults;
}

export function getContestResults() {
  return getResultsData().contestResults;
}

export function getPagesData() {
  return safeReadEntity<PagesData>("pages", pagesFallback);
}
