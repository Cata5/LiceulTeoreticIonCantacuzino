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
  sourceUrl?: string;
  externalUrl?: string;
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
  externalUrl?: string;
  hasGallery?: boolean;
  gallery?: string[];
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
  year?: number;
  promoted?: string;
  countyAverage?: string;
  details?: string;
  romana?: string | number;
  mate?: string | number;
  proba3?: string | number;
  medie?: string | number;
  specializare?: string;
  /** Număr de elevi admiși (istoric agregat, fără note individuale) */
  admittedCount?: number;
  /** Câmpuri specifice Olimpiade & Concursuri Școlare */
  contestName?: string;
  discipline?: string;
  stage?: string;
  award?: string;
  student?: string;
  mentor?: string;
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

export interface CustomResultSection {
  id: string;
  slug: string;
  title: string;
  description?: string;
  year?: number;
  type?: "bac" | "admitere" | "custom";
  entries: ResultEntry[];
}

export interface ResultsData {
  bacResults: ResultEntry[];
  admitereResults: ResultEntry[];
  contestResults: ResultEntry[];
  specializari?: string[];
  customSections?: CustomResultSection[];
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
  customPages?: CustomPageItem[];
}

export type HeroType = "standard" | "banner" | "split" | "minimal";

export type BlockType =
  | "text"
  | "callout"
  | "cards_grid"
  | "accordion"
  | "split_media"
  | "documents"
  | "cta";

export interface TextBlockData {
  title?: string;
  lead?: string;
  subtitle?: string;
  content: string;
  align?: "left" | "center";
}

export interface CalloutBlockData {
  type?: "info" | "success" | "warning" | "tip";
  variant?: "info" | "success" | "warning" | "tip";
  title?: string;
  message: string;
}

export interface CardItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
  link?: string;
  linkUrl?: string;
  linkText?: string;
  tag?: string;
}

export interface CardsGridBlockData {
  title?: string;
  subtitle?: string;
  columns?: 2 | 3 | 4;
  cards: CardItem[];
}

export interface AccordionItem {
  id: string;
  title?: string;
  question?: string;
  content?: string;
  answer?: string;
}

export interface AccordionBlockData {
  title?: string;
  subtitle?: string;
  items: AccordionItem[];
}

export interface SplitMediaBlockData {
  title: string;
  description: string;
  mediaUrl?: string;
  imageUrl?: string;
  mediaAlt?: string;
  imageAlt?: string;
  mediaPosition?: "left" | "right";
  badge?: string;
  bullets?: string[];
  buttonText?: string;
  linkText?: string;
  buttonLink?: string;
  linkUrl?: string;
}

export interface DocumentDownloadItem {
  id: string;
  title: string;
  fileUrl: string;
  fileType?: string;
  fileSize?: string;
  date?: string;
}

export interface DocumentsBlockData {
  title?: string;
  subtitle?: string;
  documents: DocumentDownloadItem[];
}

export interface CtaBlockData {
  title: string;
  description?: string;
  primaryButtonText: string;
  primaryButtonLink?: string;
  primaryButtonUrl?: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
  secondaryButtonUrl?: string;
}

export type PageBlock =
  | { id: string; type: "text"; data: TextBlockData }
  | { id: string; type: "callout"; data: CalloutBlockData }
  | { id: string; type: "cards_grid"; data: CardsGridBlockData }
  | { id: string; type: "accordion"; data: AccordionBlockData }
  | { id: string; type: "split_media"; data: SplitMediaBlockData }
  | { id: string; type: "documents"; data: DocumentsBlockData }
  | { id: string; type: "cta"; data: CtaBlockData };

export interface CustomPageItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  heroType: HeroType;
  heroImage?: string;
  badge?: string;
  blocks: PageBlock[];
  isPublished: boolean;
  sortOrder: number;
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
