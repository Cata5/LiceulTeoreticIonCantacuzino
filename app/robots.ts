import type { MetadataRoute } from "next";

import { getSettingsData } from "@/lib/content";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const settingsData = getSettingsData();
  const siteConfig = settingsData.site;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/api/admin", "/api/admin/"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
