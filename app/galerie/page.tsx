import type { Metadata } from "next";
import Image from "next/image";
import { Images } from "lucide-react";

import EmptyState from "@/components/EmptyState";
import Layout from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { getAllGallery } from "@/lib/content";

export const metadata: Metadata = {
  title: "Galerie",
  description: "Galerie foto cu activități, proiecte și viața școlii.",
};

export default function GaleriePage() {
  const items = getAllGallery();

  return (
    <Layout
      title="Galerie"
      description="O imagine spune povestea comunității noastre: proiecte, activități și momente importante."
      breadcrumbs={[{ label: "Galerie" }]}
    >
      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {items.map((item) => (
            <figure
              key={item.id}
              className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative h-44 sm:h-52">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
              </div>
              <figcaption className="space-y-2 p-3">
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <Badge variant="outline">{item.category}</Badge>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Images}
          title="Galerie foto în pregătire"
          description="Fotografiile din activitatea școlii vor fi publicate aici de către administrația unității."
        />
      )}
    </Layout>
  );
}
