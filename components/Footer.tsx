import Link from "next/link";

import { siteConfig } from "@/lib/site";

const footerLinks = [
  { label: "Clase", href: "/clase" },
  { label: "Rezultate", href: "/rezultate" },
  { label: "Extrascolare", href: "/extrascolare" },
  { label: "Documente", href: "/documente" },
  { label: "Revista", href: "/revista" },
  { label: "E-learning", href: "/elearning" },
  { label: "Orientare", href: "/orientare" },
];

export default function Footer() {
  const schoolSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(siteConfig.name)}`;
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    siteConfig.contact.address
  )}`;

  return (
    <footer className="mt-16 border-t border-white/20 bg-gradient-to-b from-transparent to-emerald-500/5 py-10">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div>
          <Link
            href={schoolSearchUrl}
            target="_blank"
            rel="noreferrer"
            className="text-base font-semibold text-emerald-700 transition hover:text-emerald-600 hover:underline dark:text-emerald-300 dark:hover:text-emerald-200"
          >
            {siteConfig.name}
          </Link>
          <Link
            href={mapsSearchUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 block text-sm text-muted-foreground transition hover:text-foreground hover:underline"
          >
            {siteConfig.contact.address}
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">Telefon: {siteConfig.contact.phone}</p>
          <p className="text-sm text-muted-foreground">Email: {siteConfig.contact.email}</p>
        </div>

        <div>
          <h3 className="text-base font-semibold">Linkuri utile</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {footerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-muted-foreground transition hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-base font-semibold">Platforme externe</h3>
          <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
            <Link href={siteConfig.social.facebook} target="_blank" rel="noreferrer" className="hover:text-foreground">
              Facebook oficial
            </Link>
            <Link href={siteConfig.social.moodle} target="_blank" rel="noreferrer" className="hover:text-foreground">
              Moodle
            </Link>
            <Link href={siteConfig.social.orientare} target="_blank" rel="noreferrer" className="hover:text-foreground">
              Orientare scolara
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-8 w-full max-w-7xl border-t border-white/20 px-4 pt-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
        © {new Date().getFullYear()} {siteConfig.name}. Toate drepturile rezervate.
      </div>
    </footer>
  );
}
