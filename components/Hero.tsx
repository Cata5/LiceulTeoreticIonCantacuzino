/* eslint-disable @next/next/no-img-element */

import { MotionReveal } from "@/components/MotionReveal";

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
  badge = "Educație modernă în Pitești",
  title = "Liceul Teoretic Ion Cantacuzino",
  tagline = "--Ion Cantacuzino--",
  description =
    "Fii precum o stea, avand propria ta lege si propria ta traiectorie. Descoperă oferta educațională, proiectele și noutățile comunității noastre.",
  image = heroImagePath,
  alt = "Liceul Teoretic Ion Cantacuzino",
}: HeroProps) {
  return (
    <section className="relative min-h-[100svh] overflow-hidden border-b border-white/20">
      <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(6,50,36,0.78),rgba(6,43,32,0.76))]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.28),transparent_58%)]" />

      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-7xl items-center px-4 pb-16 pt-36 sm:px-6 lg:px-8 lg:pt-40">
        <MotionReveal className="mx-auto w-full max-w-4xl text-center" delay={0.05}>
          <p className="inline-flex rounded-full border border-white/35 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/90 sm:text-sm">
            {badge}
          </p>
          <h1 className="mt-6 text-4xl font-black uppercase tracking-wide text-white sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-white/90 sm:text-xl sm:leading-8">
            {description}
          </p>
          <p className="mt-3 text-sm font-semibold tracking-[0.08em] text-white/85 sm:text-base">
            {tagline}
          </p>
          <div className="mt-12 flex justify-center">
            <div className="flex flex-col items-center gap-2 text-white/85">
              <span className="text-xs uppercase tracking-[0.18em]">Scroll</span>
              <div className="flex h-10 w-6 justify-center rounded-full border border-white/60 p-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-white" />
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
