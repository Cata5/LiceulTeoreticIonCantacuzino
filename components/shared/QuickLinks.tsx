import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  Compass,
  FileText,
  GraduationCap,
  Images,
  MonitorPlay,
} from "lucide-react";

const quickLinks = [
  { title: "Orar", description: "Programul cursurilor pe clase", href: "/orar", icon: CalendarDays },
  { title: "Clase", description: "Diriginți și specializări", href: "/clase", icon: GraduationCap },
  { title: "Rezultate", description: "BAC, admitere, concursuri", href: "/rezultate", icon: Award },
  { title: "Documente", description: "Formulare și regulamente", href: "/documente", icon: FileText },
  { title: "Galerie", description: "Fotografii din activitatea școlii", href: "/galerie", icon: Images },
  { title: "Revista", description: "Ediții digitale ale revistei", href: "/revista", icon: BookOpen },
  { title: "E-learning", description: "Moodle și Cisco Networking Academy", href: "/elearning", icon: MonitorPlay },
  { title: "Orientare", description: "Consiliere școlară și profesională", href: "/orientare", icon: Compass },
];

export default function QuickLinks() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {quickLinks.map((item) => {
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className="group block rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary"
          >
            <span className="flex items-start gap-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-900">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-base font-semibold tracking-tight text-foreground">
                  {item.title}
                  <ArrowRight className="size-4 text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {item.description}
                </span>
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
