import Link from "next/link";
import {
  Bookmark,
  CalendarDays,
  CheckSquare,
  IdCard,
  ImageIcon,
  Puzzle,
  Star,
  Users,
} from "lucide-react";

const overviewItems = [
  {
    title: "Istoric liceu",
    description:
      "Este fostul liceu sanitar din Arges. O scurta prezentare a istoricului liceului iti ofera o imagine clara despre evolutia scolii in timp.",
    href: "#despre-liceu",
    icon: Bookmark,
  },
  {
    title: "Oferta educationala",
    description:
      "Aici poti vedea oferta pentru admiterea la liceu si postliceala, plus mediile de admitere din anul anterior.",
    href: "/oferta-educationala",
    icon: Star,
  },
  {
    title: "Profesori",
    description:
      "In aceasta pagina poti face cunostinta cu profesorii care predau la Liceul Teoretic Ion Cantacuzino.",
    href: "/profesori",
    icon: Users,
  },
  {
    title: "Galerie",
    description:
      "O imagine face cat 1000 de cuvinte. Aici poti vedea albumul nostru de fotografii digitale.",
    href: "/galerie",
    icon: ImageIcon,
  },
  {
    title: "Orar",
    description:
      "Parintii, elevii si alte persoane interesate pot consulta aici orarul fiecarei clase.",
    href: "/orar",
    icon: CalendarDays,
  },
  {
    title: "Clase",
    description:
      "Diriginti, sali de clasa, profiluri si specializari. Le gasesti pe toate in aceasta pagina.",
    href: "/clase",
    icon: IdCard,
  },
  {
    title: "Rezultate",
    description: "Rezultatele la concursuri, olimpiade, bacalaureat si admitere.",
    href: "/rezultate",
    icon: CheckSquare,
  },
  {
    title: "Extrascolare",
    description:
      "Activitati extrascolare, proiecte judetene, interjudetene, nationale si internationale.",
    href: "/extrascolare",
    icon: Puzzle,
  },
] as const;

interface AboutOverviewProps {
  title?: string;
  subtitle?: string;
}

export default function AboutOverview({
  title = "Despre noi",
  subtitle =
    "Exploreaza rapid cele mai importante sectiuni despre liceu, activitati si resurse pentru elevi si parinti.",
}: AboutOverviewProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/30 bg-white/65 p-6 shadow-2xl shadow-black/5 backdrop-blur-xl sm:p-8 lg:p-10 dark:border-white/10 dark:bg-white/5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(251,191,36,0.18),transparent_36%),radial-gradient(circle_at_90%_0%,rgba(14,165,233,0.1),transparent_38%)]" />

      <div className="relative">
        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-300">
            Portal informativ
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {overviewItems.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="group relative rounded-2xl border border-border/70 bg-background/70 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-amber-400/70 hover:shadow-lg hover:shadow-amber-500/10"
              >
                <div className="grid grid-cols-[3rem_1fr] items-start gap-4">
                  <span className="inline-flex size-12 items-center justify-center rounded-xl border border-amber-300/80 bg-amber-50 text-amber-600 shadow-sm shadow-amber-200/70 transition duration-300 group-hover:scale-105 group-hover:bg-amber-100 dark:border-amber-300/40 dark:bg-amber-300/10 dark:text-amber-300 dark:shadow-none dark:group-hover:bg-amber-300/15">
                    <Icon className="size-5" />
                  </span>

                  <div className="border-l border-border/80 pl-4">
                    <h3 className="text-lg font-semibold tracking-tight sm:text-xl">
                      <Link
                        href={item.href}
                        className="outline-none transition-colors hover:text-amber-700 focus-visible:text-amber-700 dark:hover:text-amber-300 dark:focus-visible:text-amber-300"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
