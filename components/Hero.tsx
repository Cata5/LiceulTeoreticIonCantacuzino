import Image from "next/image";
import Link from "next/link";

import { MotionReveal } from "@/components/MotionReveal";
import { Button } from "@/components/ui/button";

interface HeroProps {
  badge?: string;
  title?: string;
  description?: string;
}

export default function Hero({
  badge = "Educatie moderna in Pitesti",
  title = "Liceul Teoretic Ion Cantacuzino",
  description =
    "Fii precum o stea, avand propria ta lege si propria ta traiectorie. Descopera oferta educationala, proiectele si noutatile comunitatii noastre.",
}: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.22),_transparent_60%),radial-gradient(circle_at_80%_20%,_rgba(14,165,233,0.16),_transparent_45%)]" />
      <div className="relative mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
        <MotionReveal className="order-2 lg:order-1" delay={0.05}>
          <p className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            {badge}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/oferta-educationala">Vezi oferta educationala</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/noutati">Ultimele noutati</Link>
            </Button>
          </div>
        </MotionReveal>

        <MotionReveal className="order-1 lg:order-2" delay={0.15}>
          <div className="relative h-[280px] overflow-hidden rounded-[2rem] border border-white/30 shadow-2xl shadow-emerald-500/20 sm:h-[380px]">
            <Image
              src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=80"
              alt="Elevi intr-un campus modern"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
