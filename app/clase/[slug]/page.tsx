import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getAllClasses, getClassBySlug } from "@/lib/content";

type ClassPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const classes = getAllClasses();
  if (classes.length === 0) {
    return [{ slug: "_empty" }];
  }
  return classes.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: ClassPageProps): Promise<Metadata> {
  const { slug } = await params;
  const classInfo = getClassBySlug(slug);

  if (!classInfo) {
    return {
      title: "Clasa indisponibilă",
    };
  }

  return {
    title: `${classInfo.name} - ${classInfo.specialization}`,
    description: `Detalii pentru ${classInfo.name}: diriginte, specializare, sală și număr elevi.`,
  };
}

export default async function ClasaDetaliuPage({ params }: ClassPageProps) {
  const { slug } = await params;
  const classInfo = getClassBySlug(slug);

  if (!classInfo) {
    notFound();
  }

  return (
    <Layout
      title={`${classInfo.name} - ${classInfo.specialization}`}
      description="Informații administrative și educaționale despre clasă."
      breadcrumbs={[
        { label: "Clase", href: "/clase" },
        { label: classInfo.name },
      ]}
    >
      <Card className="p-6">
        <dl className="grid gap-3 text-sm sm:grid-cols-2 sm:text-base">
          <div>
            <dt className="font-semibold">Profil</dt>
            <dd className="text-muted-foreground">{classInfo.profile}</dd>
          </div>
          <div>
            <dt className="font-semibold">Specializare</dt>
            <dd className="text-muted-foreground">{classInfo.specialization}</dd>
          </div>
          <div>
            <dt className="font-semibold">Diriginte</dt>
            <dd className="text-muted-foreground">{classInfo.teacher}</dd>
          </div>
          <div>
            <dt className="font-semibold">Sala</dt>
            <dd className="text-muted-foreground">{classInfo.room}</dd>
          </div>
          {classInfo.students > 0 ? (
            <div>
              <dt className="font-semibold">Număr elevi</dt>
              <dd className="text-muted-foreground">{classInfo.students}</dd>
            </div>
          ) : null}
        </dl>
      </Card>
    </Layout>
  );
}
