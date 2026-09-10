import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

import { getSettingsData } from "@/lib/content";
import { resolveRuntimeAssetPath } from "@/lib/asset-path";

const navigationLinks = [
  { label: "Acasă", href: "/" },
  { label: "Istoric liceu", href: "/istoric-liceu" },
  { label: "Ofertă educațională", href: "/oferta-educationala" },
  { label: "Noutăți", href: "/noutati" },
  { label: "Proiecte", href: "/proiecte" },
  { label: "Profesori", href: "/profesori" },
  { label: "Contact", href: "/contact" },
];

const resourceLinks = [
  { label: "Orar", href: "/orar" },
  { label: "Clase", href: "/clase" },
  { label: "Rezultate", href: "/rezultate" },
  { label: "Documente", href: "/documente" },
  { label: "Galerie", href: "/galerie" },
  { label: "Revista", href: "/revista" },
  { label: "E-learning", href: "/elearning" },
  { label: "Orientare", href: "/orientare" },
];

const mapsSearchUrl =
  "https://www.google.com/maps/place/Ion+Cantacuzino+Theoretical+High+School/@44.8707775,24.8420988,17z/data=!3m1!4b1!4m6!3m5!1s0x40b2bb9f67a51027:0xa10ee536dcca1535!8m2!3d44.8707775!4d24.8446791!16s%2Fg%2F11c1xdr4hn?entry=ttu&g_ep=EgoyMDI2MDQwOC4wIKXMDSoASAFQAw%3D%3D";

export default function Footer() {
  const settings = getSettingsData();
  const siteConfig = settings.site;

  return (
    <footer className="mt-auto bg-[#101614] text-white/80 pb-16 md:pb-0">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_0.9fr_0.9fr_1fr] lg:px-8">
        {/* School identity */}
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveRuntimeAssetPath(settings.navbar.logoDesktopDark)}
            alt=""
            aria-hidden="true"
            width={120}
            height={120}
            className="h-20 w-auto object-contain"
          />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Liceu teoretic cu tradiție în învățământul sanitar din Argeș,
            continuând astăzi o ofertă educațională liceală și postliceală.
          </p>
          <div className="mt-5 space-y-2 text-sm">
            <a
              href={mapsSearchUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-2.5 text-white/70 transition-colors hover:text-white"
            >
              <MapPin className="mt-0.5 size-4 shrink-0 text-green-500" />
              <span>{siteConfig.contact.address}, {siteConfig.contact.postalCode}</span>
            </a>
            <a
              href={`tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-2.5 text-white/70 transition-colors hover:text-white"
            >
              <Phone className="size-4 shrink-0 text-green-500" />
              {siteConfig.contact.phone}
            </a>
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="flex items-center gap-2.5 text-white/70 transition-colors hover:text-white"
            >
              <Mail className="size-4 shrink-0 text-green-500" />
              {siteConfig.contact.email}
            </a>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Navigație">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Navigație
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navigationLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white/70 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Resources */}
        <nav aria-label="Resurse">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Resurse
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {resourceLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white/70 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* External platforms */}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Platforme externe
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-white/70 transition-colors hover:text-white"
              >
                Facebook oficial
                <ArrowUpRight className="size-3.5" />
              </a>
            </li>
            <li>
              <a
                href={siteConfig.social.moodle}
                target="_blank"
                rel="noreferrer"
                className="text-white/70 transition-colors hover:text-white"
              >
                Moodle Cantacuzino
              </a>
            </li>
            <li>
              <a
                href={siteConfig.social.cisco}
                target="_blank"
                rel="noreferrer"
                className="text-white/70 transition-colors hover:text-white"
              >
                Cisco Networking Academy
              </a>
            </li>
            <li>
              <a
                href={siteConfig.social.orientare}
                target="_blank"
                rel="noreferrer"
                className="text-white/70 transition-colors hover:text-white"
              >
                Orientare școlară și profesională
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 px-4 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>
              © {new Date().getFullYear()} {siteConfig.name}, Pitești. Toate drepturile rezervate.
            </p>
            <div className="flex items-center gap-3 text-white/60">
              <Link
                href="/politica-de-confidentialitate"
                className="transition-colors hover:text-white underline-offset-4 hover:underline"
              >
                Politică de confidențialitate (GDPR)
              </Link>
              <span>·</span>
              <Link
                href="/termeni-si-conditii"
                className="transition-colors hover:text-white underline-offset-4 hover:underline"
              >
                Termeni și condiții
              </Link>
            </div>
          </div>
          <p>Unitate de învățământ preuniversitar de stat · județul Argeș</p>
        </div>
      </div>
    </footer>
  );
}
