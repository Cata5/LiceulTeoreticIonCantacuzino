import type {
  ClassItem,
  DocumentsData,
  GalleryItem,
  NewsArticle,
  PagesData,
  ProjectItem,
  ResultsData,
  TeacherItem,
  SettingsData,
} from "@/lib/types";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";
import { readEntitySync } from "@/lib/server/content-store";

const settingsFallback: SettingsData = {
  site: {
    name: "Liceul Teoretic Ion Cantacuzino",
    description:
      "Website oficial modern pentru prezentarea ofertei educationale, noutatilor si rezultatelor Liceului Teoretic Ion Cantacuzino.",
    url: "https://liceulteoreticioncantacuzino.ro",
    ogImage:
      "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=1600&q=80",
    contact: {
      address: "Str. Dr. Carol Davila, nr. 1, Cartier Gavana III, Pitesti, Arges",
      postalCode: "110286",
      phone: "(+40 248) 282 250",
      rds: "(40 348) 430 078",
      email: "liceulteoreticioncantacuzino@yahoo.com",
    },
    social: {
      facebook: "https://www.facebook.com/Sanitar.Ion.Cantacuzino.Pitesti/",
      moodle: "https://liceulteoreticioncantacuzino.ro/moodlecantacuzino/",
      orientare: "https://osp.evolearn.info/",
      cisco: "https://www.netacad.com/",
    },
  },
  navbar: {
    logoDesktopLight: "/logo/logo_big.png",
    logoDesktopDark: "/logo/logo_big_inv.png",
    logoMobileLight: "/logo/logo.png",
    logoMobileDark: "/logo/logo_inversed.png",
    links: [
      { title: "Acasă", href: "/" },
      { title: "Ofertă educațională", href: "/oferta-educationala" },
      { title: "Noutăți", href: "/noutati" },
      { title: "Proiecte", href: "/proiecte" },
      { title: "Profesori", href: "/profesori" },
      { title: "Contact", href: "/contact" },
    ],
  },
  footer: {
    links: [
      { label: "Clase", href: "/clase" },
      { label: "Rezultate", href: "/rezultate" },
      { label: "Extrascolare", href: "/extrascolare" },
      { label: "Documente", href: "/documente" },
      { label: "Revista", href: "/revista" },
      { label: "E-learning", href: "/elearning" },
      { label: "Orientare", href: "/orientare" },
    ],
  },
};

export function getSettingsData() {
  return normalizeSettingsData(safeReadEntity<Partial<SettingsData>>("settings", settingsFallback));
}

function normalizeSettingsData(value: Partial<SettingsData>): SettingsData {
  return {
    site: {
      ...settingsFallback.site,
      ...value.site,
      ogImage: resolveRuntimeAssetPath(value.site?.ogImage ?? settingsFallback.site.ogImage),
      contact: {
        ...settingsFallback.site.contact,
        ...(value.site?.contact || {}),
      },
      social: {
        ...settingsFallback.site.social,
        ...(value.site?.social || {}),
      },
    },
    navbar: {
      ...settingsFallback.navbar,
      ...value.navbar,
      logoDesktopLight: resolveRuntimeAssetPath(
        value.navbar?.logoDesktopLight ?? settingsFallback.navbar.logoDesktopLight
      ),
      logoDesktopDark: resolveRuntimeAssetPath(
        value.navbar?.logoDesktopDark ?? settingsFallback.navbar.logoDesktopDark
      ),
      logoMobileLight: resolveRuntimeAssetPath(
        value.navbar?.logoMobileLight ?? settingsFallback.navbar.logoMobileLight
      ),
      logoMobileDark: resolveRuntimeAssetPath(
        value.navbar?.logoMobileDark ?? settingsFallback.navbar.logoMobileDark
      ),
      links: Array.isArray(value.navbar?.links) ? value.navbar.links : settingsFallback.navbar.links,
    },
    footer: {
      ...settingsFallback.footer,
      ...value.footer,
      links: Array.isArray(value.footer?.links) ? value.footer.links : settingsFallback.footer.links,
    },
  };
}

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
  return [...allNews]
    .map((item) => ({
      ...item,
      image: resolveRuntimeAssetPath(item.image),
    }))
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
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
      description:
        "Fii precum o stea, avand propria ta lege si propria ta traiectorie. Descoperă oferta educațională, proiectele și noutățile comunității noastre.",
      image: "/images/liceu1_1.jpg",
      alt: "Clădirea Liceului Teoretic Ion Cantacuzino",
    },
    aboutOverview: {
      title: "Despre noi",
      subtitle:
        "Exploreaza rapid cele mai importante sectiuni despre liceu, activitati si resurse pentru elevi si parinti.",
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
  return safeReadEntity<ProjectItem[]>("projects", []).map((item) => ({
    ...item,
    image: resolveRuntimeAssetPath(item.image),
  }));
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
  return safeReadEntity<TeacherItem[]>("teachers", []).map((item) => ({
    ...item,
    image: item.image ? resolveRuntimeAssetPath(item.image) : item.image,
  }));
}

export function getAllGallery() {
  return safeReadEntity<GalleryItem[]>("gallery", []).map((item) => ({
    ...item,
    image: resolveRuntimeAssetPath(item.image),
  }));
}

export function getDocumentsData() {
  const data = safeReadEntity<DocumentsData>("documents", documentsFallback);

  return {
    ...data,
    documents: data.documents.map((item) => ({
      ...item,
      href: resolveRuntimeAssetPath(item.href),
    })),
    magazineIssues: data.magazineIssues.map((item) => ({
      ...item,
      pdfUrl: resolveRuntimeAssetPath(item.pdfUrl),
      cover: resolveRuntimeAssetPath(item.cover),
    })),
  };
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
  const data = safeReadEntity<PagesData>("pages", pagesFallback);

  return {
    ...data,
    home: {
      ...data.home,
      hero: {
        ...data.home.hero,
        image: resolveRuntimeAssetPath(data.home.hero.image),
      },
    },
    contact: {
      ...data.contact,
      image: resolveRuntimeAssetPath(data.contact.image),
    },
    ofertaEducationala: {
      ...data.ofertaEducationala,
      image: resolveRuntimeAssetPath(data.ofertaEducationala.image),
    },
  };
}
