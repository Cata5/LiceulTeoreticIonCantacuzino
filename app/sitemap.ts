import type { MetadataRoute } from "next";

import { getAllClasses, getAllNews, getAllProjects, getSettingsData } from "@/lib/content";

export const dynamic = "force-static";

const staticRoutes = [
  "",
  "/istoric-liceu",
  "/oferta-educationala",
  "/oferta-educationala/liceu",
  "/oferta-educationala/liceu/medii-anteriori",
  "/oferta-educationala/postliceala",
  "/smartlab",
  "/proiecte",
  "/noutati",
  "/profesori",
  "/galerie",
  "/orar",
  "/clase",
  "/rezultate",
  "/rezultate/bac",
  "/rezultate/admitere",
  "/rezultate/concursuri",
  "/extrascolare",
  "/documente",
  "/revista",
  "/elearning",
  "/orientare",
  "/contact",
  "/politica-de-confidentialitate",
  "/termeni-si-conditii",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const settingsData = getSettingsData();
  const siteConfig = settingsData.site;

  const staticEntries = staticRoutes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: now,
  }));

  const newsEntries = getAllNews().map((item) => ({
    url: `${siteConfig.url}/noutati/${item.slug}`,
    lastModified: new Date(item.date),
  }));

  const projectEntries = getAllProjects().map((item) => ({
    url: `${siteConfig.url}/proiecte/${item.slug}`,
    lastModified: now,
  }));

  const classEntries = getAllClasses().map((item) => ({
    url: `${siteConfig.url}/clase/${item.slug}`,
    lastModified: now,
  }));

  return [...staticEntries, ...newsEntries, ...projectEntries, ...classEntries];
}
