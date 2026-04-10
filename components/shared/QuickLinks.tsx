import Link from "next/link";

import { Card } from "@/components/ui/card";

const quickLinks = [
  {
    title: "Orar",
    description: "Programul cursurilor pe clase si intervale.",
    href: "/orar",
  },
  {
    title: "Profesori",
    description: "Echipa didactica si disciplinele predate.",
    href: "/profesori",
  },
  {
    title: "Clase",
    description: "Diriginti, profiluri si specializari.",
    href: "/clase",
  },
];

export default function QuickLinks() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {quickLinks.map((item) => (
        <Card key={item.title} className="p-6 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-sky-500/10">
          <h3 className="text-lg font-semibold">{item.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
          <Link href={item.href} className="mt-4 inline-block text-sm font-semibold text-sky-700 dark:text-sky-300">
            Acceseaza
          </Link>
        </Card>
      ))}
    </div>
  );
}
