import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  FileText,
  GraduationCap,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

import FaqAccordion from "@/components/FaqAccordion";
import Hero from "@/components/Hero";
import { MotionReveal } from "@/components/MotionReveal";
import NewsCard from "@/components/NewsCard";
import SectionWrapper from "@/components/SectionWrapper";
import AboutOverview from "@/components/shared/AboutOverview";
import QuickLinks from "@/components/shared/QuickLinks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRoDate } from "@/lib/date";
import { getAllFaqs, getLatestNews, getPagesData, getSettingsData } from "@/lib/content";

export const dynamic = "force-dynamic";

const offers = [
  {
    title: "Învățământ liceal",
    href: "/oferta-educationala/liceu",
    icon: GraduationCap,
    description:
      "Profiluri teoretice cu pregătire pentru examenul de bacalaureat și orientare academică.",
    specializations: [
      "Matematică-Informatică",
      "Științe ale naturii",
      "Filologie",
      "Științe sociale",
    ],
  },
  {
    title: "Învățământ postliceal",
    href: "/oferta-educationala/postliceala",
    icon: HeartPulse,
    description:
      "Școală postliceală sanitară, orientată spre practică și integrarea rapidă pe piața muncii.",
    specializations: ["Asistent medical generalist (AMG)", "Asistent medical de farmacie (AMF)"],
  },
];

export default function HomePage() {
  const latestNews = getLatestNews(3);
  const pagesData = getPagesData();
  const settingsData = getSettingsData();
  const siteConfig = settingsData.site;
  const faqs = getAllFaqs();
  const mapsSearchUrl =
    "https://www.google.com/maps/place/Ion+Cantacuzino+Theoretical+High+School/@44.8707775,24.8420988,17z/data=!3m1!4b1!4m6!3m5!1s0x40b2bb9f67a51027:0xa10ee536dcca1535!8m2!3d44.8707775!4d24.8446791!16s%2Fg%2F11c1xdr4hn?entry=ttu&g_ep=EgoyMDI2MDQwOC4wIKXMDSoASAFQAw%3D%3D";

  return (
    <>
      <Hero
        badge={pagesData.home.hero.badge}
        title={pagesData.home.hero.title}
        tagline={pagesData.home.hero.tagline}
        description={pagesData.home.hero.description}
        image={pagesData.home.hero.image}
        alt={pagesData.home.hero.alt}
      />

      {/* Informații importante */}
      <SectionWrapper className="pt-10 sm:pt-12">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          <span aria-hidden="true" className="mb-3 block h-1 w-10 rounded-full bg-primary" />
          Informații importante
        </h2>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold tracking-tight">Anunțuri recente</h3>
              <Link
                href="/noutati"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-dark"
              >
                Toate noutățile
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {latestNews.slice(0, 3).map((article) => (
                <li key={article.id}>
                  <Link
                    href={`/noutati/${article.slug}`}
                    className="group flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between"
                  >
                    <span className="font-medium text-foreground transition-colors group-hover:text-primary">
                      {article.title}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground sm:pl-4">
                      {formatRoDate(article.date)} · {article.category}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col p-6">
            <h3 className="text-lg font-semibold tracking-tight">Documente și resurse</h3>
            <ul className="mt-4 flex-1 space-y-3 text-sm">
              <li>
                <Link
                  href="/documente"
                  className="inline-flex items-center gap-2 font-medium text-foreground hover:text-primary"
                >
                  <FileText className="size-4 text-muted-foreground" />
                  Documente și formulare
                </Link>
              </li>
              <li>
                <Link
                  href="/orar"
                  className="inline-flex items-center gap-2 font-medium text-foreground hover:text-primary"
                >
                  <CalendarDays className="size-4 text-muted-foreground" />
                  Orarul claselor
                </Link>
              </li>
              <li>
                <Link
                  href="/clase"
                  className="inline-flex items-center gap-2 font-medium text-foreground hover:text-primary"
                >
                  <GraduationCap className="size-4 text-muted-foreground" />
                  Clase și diriginți
                </Link>
              </li>
            </ul>
            <Button asChild variant="secondary" className="mt-6 w-full">
              <Link href="/documente">Vezi toate documentele</Link>
            </Button>
          </Card>
        </div>
      </SectionWrapper>

      {/* Despre liceu */}
      <SectionWrapper className="pt-0 sm:pt-0">
        <AboutOverview />
      </SectionWrapper>

      {/* Ofertă educațională */}
      <SectionWrapper
        title="Ofertă educațională"
        subtitle="Două trasee clare pentru elevii și absolvenții care doresc să se formeze la Liceul Teoretic „Ion Cantacuzino”."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {offers.map((offer) => {
            const Icon = offer.icon;

            return (
              <Card key={offer.title} className="flex flex-col p-7">
                <div className="flex items-center gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-900">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="text-xl font-semibold tracking-tight">{offer.title}</h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {offer.description}
                </p>
                <ul className="mt-5 space-y-2.5">
                  {offer.specializations.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                      <span className="text-foreground/90">{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex-1" />
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <Link href={offer.href}>
                    Detalii ofertă
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </Card>
            );
          })}
        </div>
      </SectionWrapper>

      {/* Noutăți */}
      <SectionWrapper
        title="Noutăți"
        subtitle="Anunțuri și informații oficiale privind activitatea liceului."
      >
        {latestNews.length > 0 ? (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {latestNews.map((article, index) => (
                <MotionReveal key={article.id} delay={index * 0.06}>
                  <NewsCard article={article} />
                </MotionReveal>
              ))}
            </div>
            <div className="mt-8">
              <Button asChild variant="secondary">
                <Link href="/noutati">Vezi toate noutățile</Link>
              </Button>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nu există încă anunțuri publicate. Informațiile oficiale vor fi afișate aici.
          </p>
        )}
      </SectionWrapper>

      {/* Acces rapid */}
      <SectionWrapper
        title="Acces rapid"
        subtitle="Resursele utilizate cel mai des de elevi, părinți și profesori."
      >
        <QuickLinks />
      </SectionWrapper>

      {/* FAQ - Intrebari frecvente */}
      <SectionWrapper>
        <FaqAccordion faqs={faqs} />
      </SectionWrapper>

      {/* Contact */}
      <SectionWrapper className="pt-0 sm:pt-0">
        <Card className="p-8">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Contact</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Secretariatul liceului este la dispoziția elevilor, părinților și viitorilor
                candidați în timpul programului de lucru.
              </p>
              <div className="mt-6 space-y-3 text-sm">
                <a
                  href={mapsSearchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-3 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  {siteConfig.contact.address}, {siteConfig.contact.postalCode}
                </a>
                <div className="flex items-start gap-3 text-muted-foreground">
                  <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div className="space-y-0.5">
                    <p className="text-foreground font-medium">
                      Secretariat: {siteConfig.contact.scheduleSecretariat || "Luni – Vineri: 08:00 – 16:00"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Public: {siteConfig.contact.schedulePublic || "Luni – Joi: 10:00 – 14:00"} · Audiențe: {siteConfig.contact.scheduleAudiente || "Marți & Joi: 11:00 – 13:00"}
                    </p>
                  </div>
                </div>
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Phone className="size-4 shrink-0 text-primary" />
                  {siteConfig.contact.phone}
                </a>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Mail className="size-4 shrink-0 text-primary" />
                  {siteConfig.contact.email}
                </a>
              </div>
            </div>
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <Button asChild size="lg">
                <Link href="/contact">Trimite un mesaj</Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/orientare">Servicii de orientare</Link>
              </Button>
            </div>
          </div>
        </Card>
      </SectionWrapper>
    </>
  );
}
