import type { Metadata } from "next";
import { Lora, Sora } from "next/font/google";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/theme-provider";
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
          width: 1600,
          height: 900,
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSettingsData();
  
  return (
    <html lang="ro" suppressHydrationWarning className={`${sora.variable} ${lora.variable}`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ThemeProvider defaultTheme="system" enableSystem>
          <div className="relative min-h-dvh overflow-x-hidden">
            <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_10%_10%,rgba(16,185,129,0.16),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.16),transparent_35%)]" />
            <Navbar data={settings.navbar} />
            <main>{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
