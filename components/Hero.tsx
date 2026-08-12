/* eslint-disable @next/next/no-img-element */

import Link from "next/link";

import { Button } from "@/components/ui/button";

const publicBasePath = process.env.__NEXT_ROUTER_BASEPATH ?? "";
const heroImagePath = `${publicBasePath}/images/liceu1_1.jpg`;

interface HeroProps {
  badge?: string;
  title?: string;
  tagline?: string;
  description?: string;
  image?: string;
  alt?: string;
}

export default function Hero({
  badge = "Învățământ liceal și postliceal",
  title = "Liceul Teoretic Ion Cantacuzino",
  tagline = "„Fii precum o stea, având propria ta lege și propria ta traiectorie” – Ion Cantacuzino",
  description =
    "Liceu de stat cu tradiție în învățământul sanitar din Argeș, oferind astăzi programe liceale și postliceale de sănătate și asistență pedagogică (AMG și AMF).",
  image = heroImagePath,
  alt = "Clădirea Liceului Teoretic Ion Cantacuzino",
}: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-[#0d1f16]">
      <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a1812]/95 via-[#0a1812]/78 to-[#0a1812]/40" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-white/10" />

      <div className="relative mx-auto flex min-h-[480px] w-full max-w-7xl items-center px-4 py-20 sm:min-h-[540px] sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-green-300 sm:text-sm">
            <span aria-hidden="true" className="text-green-400">
              ✦
            </span>
            {badge} · Pitești, Argeș
          </p>
          <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
            {description}
          </p>
          <p className="mt-6 max-w-xl font-serif text-base italic leading-relaxed text-green-100/90 sm:text-lg">
            {tagline}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/oferta-educationala">Ofertă educațională</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/noutati">Noutăți</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="text-white hover:bg-white/10"
            >
              <Link href="/contact">Contact</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
