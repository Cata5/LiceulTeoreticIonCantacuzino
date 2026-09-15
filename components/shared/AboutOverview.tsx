import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getPagesData } from "@/lib/content";

const sectionLinks = [
  { title: "Istoricul liceului", href: "/istoric-liceu" },
  { title: "Ofertă educațională", href: "/oferta-educationala" },
  { title: "Corpul profesoral", href: "/profesori" },
];

export default function AboutOverview() {
  const { home } = getPagesData();
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <Image
          src={home.hero.image}
          alt={home.hero.alt}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          <span aria-hidden="true" className="mb-3 block h-1 w-10 rounded-full bg-primary" />
          Despre liceu
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Liceul Teoretic „Ion Cantacuzino” din Pitești continuă tradiția învățământului
          sanitar din județul Argeș, înființat în anii 1960. Din 1994 instituția a funcționat
          ca Grup Școlar „Ion Cantacuzino”, iar din 2011 poartă denumirea actuală.
        </p>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          Instituția își onorează patronul spiritual, medicul și microbiologul Ion Cantacuzino,
          fondator al școlii românești de imunologie. Oferta educațională cuprinde astăzi
          programe liceale și postliceale de sănătate și asistență pedagogică.
        </p>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {sectionLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {item.title}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
