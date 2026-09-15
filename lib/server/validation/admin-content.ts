import "server-only";

import { z } from "zod";

import {
  ADMIN_ENTITIES,
  type AdminEntity,
} from "@/lib/server/content-store";

function sanitizeString(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim();
}

const boundedString = (max: number) =>
  z.string().max(max).transform((value) => sanitizeString(value));

const requiredString = (max: number) =>
  boundedString(max).refine((value) => value.length > 0, "Field is required");

const idString = requiredString(120).refine(
  (value) => /^[A-Za-z0-9_-]+$/.test(value),
  "Invalid id format"
);

const slugString = requiredString(160).refine(
  (value) => /^[a-z0-9-]+$/.test(value),
  "Invalid slug format"
);

function isSafeUrl(value: string) {
  if (value === "" || value === "#") {
    return true;
  }

  if (value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const safeUrl = boundedString(2048).refine((value) => isSafeUrl(value), "Invalid URL");

const optionalEmail = boundedString(320).refine(
  (value) => value.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  "Invalid email"
);

const newsItemSchema = z
  .object({
    id: idString,
    slug: slugString,
    title: requiredString(220),
    excerpt: requiredString(500),
    content: z.array(requiredString(6000)).min(1).max(60),
    date: requiredString(20).refine(
      (value) => /^\d{4}-\d{2}-\d{2}$/.test(value),
      "Invalid date format"
    ),
    category: z.enum([
      "Activitati",
      "Concursuri elevi",
      "Anunturi",
      "Proiecte",
      "Examene",
    ]),
    image: safeUrl,
    sourceUrl: safeUrl.or(z.literal("")).optional().default(""),
    externalUrl: safeUrl.or(z.literal("")).optional(),
  })
  .strict();

const projectItemSchema = z
  .object({
    id: idString,
    slug: slugString,
    title: requiredString(220),
    summary: requiredString(800),
    description: z.array(requiredString(6000)).min(1).max(80),
    image: safeUrl,
    tags: z.array(requiredString(80)).min(1).max(20),
    period: requiredString(80),
    link: safeUrl.or(z.literal("")).optional(),
    linkText: boundedString(120).optional(),
    externalUrl: safeUrl.or(z.literal("")).optional(),
    hasGallery: z.boolean().optional(),
    gallery: z.array(safeUrl).max(250).optional(),
  })
  .strict();

const classItemSchema = z
  .object({
    id: idString,
    slug: slugString,
    name: requiredString(80),
    grade: requiredString(40),
    profile: requiredString(80),
    specialization: requiredString(160),
    teacher: requiredString(160),
    room: requiredString(80),
    students: z.number().int().min(0).max(1000),
  })
  .strict();

const teacherItemSchema = z
  .object({
    id: idString,
    name: requiredString(180),
    subject: requiredString(180),
    role: boundedString(180).optional(),
    email: optionalEmail.optional(),
    image: safeUrl.optional(),
  })
  .strict();

const galleryItemSchema = z
  .object({
    id: idString,
    title: requiredString(200),
    image: safeUrl,
    category: requiredString(120),
  })
  .strict();

const documentItemSchema = z
  .object({
    id: idString,
    title: requiredString(220),
    href: safeUrl,
    type: requiredString(40),
    category: boundedString(120).optional().default("Tipizate – Şabloane"),
  })
  .strict();

const magazineIssueSchema = z
  .object({
    id: idString,
    title: requiredString(220),
    schoolYear: boundedString(60).optional(),
    editorialTeam: boundedString(1000).optional(),
    description: boundedString(1500).optional(),
    pdfUrl: safeUrl,
    cover: safeUrl,
  })
  .strict();

const scheduleBlockSchema = z
  .object({
    id: idString,
    interval: requiredString(60),
    note: requiredString(160),
  })
  .strict();

const timetableDaySchema = z.enum(["Luni", "Marti", "Miercuri", "Joi", "Vineri"]);

const timetableRowSchema = z
  .object({
    id: idString,
    classId: idString,
    className: requiredString(80),
    day: timetableDaySchema,
    interval: requiredString(60),
    subject: requiredString(180),
    teacher: requiredString(180),
    room: boundedString(120).optional(),
  })
  .strict();

const resultEntrySchema = z
  .object({
    id: boundedString(120).optional(),
    year: z.number().int().min(1900).max(2100).optional().default(2025),
    promoted: requiredString(120).optional().default("100%"),
    countyAverage: requiredString(120).optional().default(""),
    details: requiredString(1200).optional().default("Reușit"),
    romana: z.union([z.string(), z.number()]).optional(),
    mate: z.union([z.string(), z.number()]).optional(),
    proba3: z.union([z.string(), z.number()]).optional(),
    medie: z.union([z.string(), z.number()]).optional(),
    specializare: boundedString(200).optional(),
    admittedCount: z.number().int().min(0).max(10000).optional(),
    contestName: boundedString(300).optional(),
    discipline: boundedString(200).optional(),
    stage: boundedString(120).optional(),
    award: boundedString(120).optional(),
    student: boundedString(300).optional(),
    mentor: boundedString(300).optional(),
  })
  .strict();

const customResultSectionSchema = z
  .object({
    id: requiredString(120),
    slug: requiredString(120),
    title: requiredString(200),
    description: boundedString(1200).optional(),
    year: z.number().int().min(1900).max(2100).optional().default(2025),
    type: z.enum(["bac", "admitere", "custom"]).optional().default("bac"),
    entries: z.array(resultEntrySchema).max(1000).default([]),
  })
  .strict();

const pagesDataSchema = z
  .object({
    home: z
      .object({
        hero: z
          .object({
            badge: requiredString(160),
            title: requiredString(220),
            tagline: requiredString(220),
            description: requiredString(2000),
            image: safeUrl,
            alt: requiredString(220),
          })
          .strict(),
        aboutOverview: z
          .object({
            title: requiredString(220),
            subtitle: requiredString(2000),
          })
          .strict(),
        stats: z
          .array(
            z
              .object({
                id: idString,
                label: requiredString(120),
                value: requiredString(120),
              })
              .strict()
          )
          .max(40),
      })
      .strict(),
    contact: z
      .object({
        title: requiredString(220),
        description: requiredString(1200),
        image: safeUrl,
        alt: requiredString(220),
      })
      .strict(),
    ofertaEducationala: z
      .object({
        title: requiredString(220),
        description: requiredString(1200),
        image: safeUrl,
        alt: requiredString(220),
      })
      .strict(),
    termeniSiConditii: z
      .object({
        title: requiredString(220),
        description: requiredString(1200),
        dispozitiiGenerale: requiredString(5000),
        scopulPlatformei: requiredString(5000),
        proprietateIntelectuala: requiredString(5000),
        acurateteInformatii: requiredString(5000),
        utilizareAcceptabila: requiredString(5000),
        contactLitigii: requiredString(5000),
      })
      .strict()
      .optional(),
  })
  .strict();

const messageItemSchema = z
  .object({
    id: idString,
    senderName: requiredString(180),
    senderEmail: requiredString(320).refine(
      (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      "Invalid email"
    ),
    subject: requiredString(300),
    body: requiredString(10000),
    sentAt: requiredString(40).refine(
      (value) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value),
      "Invalid datetime format"
    ),
    isRead: z.boolean(),
  })
  .strict();

const faqItemSchema = z
  .object({
    id: idString,
    question: requiredString(300),
    answer: requiredString(4000),
    category: requiredString(100),
    sortOrder: z.number().int().min(0).max(1000),
  })
  .strict();

const settingsDataSchema = z
  .object({
    site: z
      .object({
        name: requiredString(100),
        description: requiredString(400),
        url: requiredString(200),
        ogImage: requiredString(500),
        contact: z
          .object({
            address: requiredString(200),
            postalCode: boundedString(20),
            phone: requiredString(50),
            rds: boundedString(50),
            email: requiredString(100),
            scheduleSecretariat: boundedString(120).optional(),
            scheduleAudiente: boundedString(120).optional(),
            schedulePublic: boundedString(120).optional(),
          })
          .strict(),
        social: z
          .object({
            facebook: boundedString(300),
            moodle: boundedString(300),
            orientare: boundedString(300),
            cisco: boundedString(300),
          })
          .strict(),
      })
      .strict(),
    navbar: z
      .object({
        logoDesktopLight: safeUrl,
        logoDesktopDark: safeUrl,
        logoMobileLight: safeUrl,
        logoMobileDark: safeUrl,
        links: z
          .array(
            z
              .object({
                title: requiredString(60),
                href: requiredString(300),
              })
              .strict()
          )
          .max(40),
        topBarLinks: z
          .array(
            z
              .object({
                title: requiredString(60),
                href: requiredString(300),
              })
              .strict()
          )
          .max(40)
          .optional()
          .default([]),
      })
      .strict(),
    footer: z
      .object({
        links: z
          .array(
            z
              .object({
                label: requiredString(60),
                href: requiredString(300),
              })
              .strict()
          )
          .max(20),
      })
      .strict(),
  })
  .strict();

const entitySchemaMap: Record<AdminEntity, z.ZodTypeAny> = {
  settings: settingsDataSchema,
  news: z.array(newsItemSchema).max(600),
  projects: z.array(projectItemSchema).max(300),
  classes: z.array(classItemSchema).max(400),
  teachers: z.array(teacherItemSchema).max(1200),
  gallery: z.array(galleryItemSchema).max(2000),
  documents: z
    .object({
      documents: z.array(documentItemSchema).max(600),
      documentCategories: z.array(requiredString(120)).max(100).optional().default([]),
      magazineIssues: z.array(magazineIssueSchema).max(400),
      scheduleBlocks: z.array(scheduleBlockSchema).max(600),
      schedulePdfUrl: safeUrl,
      timetableRows: z.array(timetableRowSchema).max(20000),
    })
    .strict(),
  results: z
    .object({
      bacResults: z.array(resultEntrySchema).max(600),
      admitereResults: z.array(resultEntrySchema).max(600),
      contestResults: z.array(resultEntrySchema).max(600),
      specializari: z.array(requiredString(120)).max(100).optional().default([]),
      customSections: z.array(customResultSectionSchema).max(50).optional().default([]),
    })
    .strict(),
  pages: pagesDataSchema,
  messages: z.array(messageItemSchema).max(20000),
  faqs: z.array(faqItemSchema).max(500),
};

const updatePayloadSchema = z
  .object({
    entity: z.enum(ADMIN_ENTITIES),
    data: z.unknown(),
  })
  .strict();

export function parseAdminUpdatePayload(payload: unknown) {
  return updatePayloadSchema.safeParse(payload);
}

export function parseAndSanitizeEntityData(entity: AdminEntity, data: unknown) {
  return entitySchemaMap[entity].safeParse(data);
}
