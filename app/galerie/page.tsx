import type { Metadata } from "next";
import Image from "next/image";

import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { getAllGallery } from "@/lib/content";

export const metadata: Metadata = {
  title: "Galerie",
  description: "Galerie foto cu activitati, proiecte si viata scolii.",
};

export default function GaleriePage() {
  const items = getAllGallery();

  return (
    <Layout
      title="Galerie"
      description="O imagine spune povestea comunitatii noastre: proiecte, activitati si momente importante."
      breadcrumbs={[{ label: "Galerie" }]}
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {items.map((item) => (
          <figure key={item.id} className="group overflow-hidden rounded-3xl border border-white/20">
            <div className="relative h-44 sm:h-52">
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 33vw"
              />
            </div>
            <figcaption className="space-y-2 p-3">
              <p className="text-sm font-medium">{item.title}</p>
              <Badge variant="outline">{item.category}</Badge>
            </figcaption>
          </figure>
        ))}
      </div>
    </Layout>
  );
}
