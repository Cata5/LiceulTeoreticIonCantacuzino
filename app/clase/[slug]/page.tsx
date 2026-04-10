import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Layout from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { getAllClasses, getClassBySlug } from "@/lib/content";

type ClassPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllClasses().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: ClassPageProps): Promise<Metadata> {
  const { slug } = await params;
  const classInfo = getClassBySlug(slug);

  if (!classInfo) {
    return {
      title: "Clasa indisponibila",
    };
  }

  return {
    title: `${classInfo.name} - ${classInfo.specialization}`,
    description: `Detalii pentru ${classInfo.name}: diriginte, specializare, sala si numar elevi.`,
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
      description="Informatii administrative si educationale despre clasa."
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
          <div>
            <dt className="font-semibold">Numar elevi</dt>
            <dd className="text-muted-foreground">{classInfo.students}</dd>
          </div>
        </dl>
      </Card>
    </Layout>
  );
}
