import type { Metadata } from "next";
import { Lora, Sora } from "next/font/google";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getSettingsData } from "@/lib/content";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

const publicBasePath = process.env.__NEXT_ROUTER_BASEPATH ?? "";
const logoIconPath = `${publicBasePath}/logo/logo.png`;

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSettingsData();
  const siteUrl = settings.site.url;
  const siteName = settings.site.name;
  const siteDescription = settings.site.description;
  const siteImage = settings.site.ogImage;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description: siteDescription,
    icons: {
      icon: logoIconPath,
      shortcut: logoIconPath,
      apple: logoIconPath,
    },
    openGraph: {
      type: "website",
      locale: "ro_RO",
      url: siteUrl,
      title: siteName,
      description: siteDescription,
      siteName: siteName,
      images: [
        {
          url: siteImage,
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteName,
      description: siteDescription,
      images: [siteImage],
    },
  };
}

function buildOrganizationSchema(settings: ReturnType<typeof getSettingsData>) {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: settings.site.name,
    url: settings.site.url,
    email: settings.site.contact.email,
    telephone: settings.site.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.site.contact.address,
      postalCode: settings.site.contact.postalCode,
      addressLocality: "Pitești",
      addressRegion: "Argeș",
      addressCountry: "RO",
    },
    sameAs: [settings.site.social.facebook],
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSettingsData();

  return (
    <html lang="ro" className={`${sora.variable} ${lora.variable}`}>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildOrganizationSchema(settings)),
          }}
        />
        <div className="relative min-h-dvh overflow-x-clip">
          <Navbar data={settings} />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
