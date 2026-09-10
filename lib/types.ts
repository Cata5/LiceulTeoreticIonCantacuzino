export type NewsCategory =
  | "Activitati"
  | "Concursuri elevi"
  | "Anunturi"
  | "Proiecte"
  | "Examene";

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  date: string;
  category: NewsCategory;
  image: string;
  sourceUrl: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string[];
  image: string;
  tags: string[];
  period: string;
  link?: string;
  linkText?: string;
}

export interface ClassItem {
  id: string;
  slug: string;
  name: string;
  grade: string;
  profile: string;
  specialization: string;
  teacher: string;
  room: string;
  students: number;
}

export interface TeacherItem {
  id: string;
  name: string;
  subject: string;
  role?: string;
  email?: string;
  image?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  image: string;
  category: string;
}

export interface ResultEntry {
  id?: string;
  year: number;
  promoted: string;
  countyAverage: string;
  details: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  href: string;
  type: string;
  category: string;
}

export interface MagazineIssue {
  id: string;
  title: string;
  pdfUrl: string;
  cover: string;
  schoolYear?: string;
  editorialTeam?: string;
  description?: string;
}

export interface ScheduleBlock {
  id: string;
  interval: string;
  note: string;
}

export type TimetableDay = "Luni" | "Marti" | "Miercuri" | "Joi" | "Vineri";

export interface TimetableRow {
  id: string;
  classId: string;
  className: string;
  day: TimetableDay;
  interval: string;
  subject: string;
  teacher: string;
  room?: string;
}

export interface DocumentsData {
  documents: DocumentItem[];
  documentCategories: string[];
  magazineIssues: MagazineIssue[];
  scheduleBlocks: ScheduleBlock[];
  schedulePdfUrl: string;
  timetableRows: TimetableRow[];
}

export interface ResultsData {
  bacResults: ResultEntry[];
  admitereResults: ResultEntry[];
  contestResults: ResultEntry[];
}

export interface SettingsData {
  site: {
    name: string;
    description: string;
    url: string;
    ogImage: string;
    contact: {
      address: string;
      postalCode: string;
      phone: string;
      rds: string;
      email: string;
      scheduleSecretariat?: string;
      scheduleAudiente?: string;
      schedulePublic?: string;
    };
    social: {
      facebook: string;
      moodle: string;
      orientare: string;
      cisco: string;
    };
  };
  navbar: {
    logoDesktopLight: string;
    logoDesktopDark: string;
    logoMobileLight: string;
    logoMobileDark: string;
    links: { title: string; href: string }[];
    topBarLinks?: { title: string; href: string }[];
  };
  footer: {
    links: { label: string; href: string }[];
  };
}

export interface PagesData {
  home: {
    hero: {
      badge: string;
      title: string;
      tagline: string;
      description: string;
      image: string;
      alt: string;
    };
    aboutOverview: {
      title: string;
      subtitle: string;
    };
    stats: {
      id: string;
      label: string;
      value: string;
    }[];
  };
  contact: {
    title: string;
    description: string;
    image: string;
    alt: string;
  };
  ofertaEducationala: {
    title: string;
    description: string;
    image: string;
    alt: string;
  };
  termeniSiConditii?: {
    title: string;
    description: string;
    dispozitiiGenerale: string;
    scopulPlatformei: string;
    proprietateIntelectuala: string;
    acurateteInformatii: string;
    utilizareAcceptabila: string;
    contactLitigii: string;
  };
}

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  sentAt: string;
  isRead: boolean;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
}
