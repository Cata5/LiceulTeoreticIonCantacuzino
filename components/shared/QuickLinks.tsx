import Link from "next/link";
import { ArrowRight, CalendarDays, GraduationCap, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const quickLinks = [
  {
    title: "Orar",
    description: "Programul cursurilor pe clase si intervale.",
    href: "/orar",
    icon: CalendarDays,
  },
  {
    title: "Profesori",
    description: "Echipa didactica si disciplinele predate.",
    href: "/profesori",
    icon: Users,
  },
  {
    title: "Clase",
    description: "Diriginti, profiluri si specializari.",
    href: "/clase",
    icon: GraduationCap,
  },
];

export default function QuickLinks() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {quickLinks.map((item) => (
        <Card
          key={item.title}
          className="group flex h-full flex-col p-6 transition-all hover:border-emerald-500/30 hover:shadow-md dark:hover:border-emerald-400/30"
        >
          <div className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
            <item.icon className="size-6" />
          </div>

          <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
          <p className="mt-2 mb-6 text-sm leading-6 text-muted-foreground">
            {item.description}
          </p>

          <div className="mt-auto">
            <Button asChild className="w-full justify-between">
              <Link href={item.href}>
                <span>Accesează</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
