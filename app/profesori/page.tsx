import type { Metadata } from "next";

import Layout from "@/components/Layout";
import { getAllTeachers } from "@/lib/content";
import { TeacherDirectory } from "./TeacherDirectory";

export const metadata: Metadata = {
  title: "Profesori",
  description: "Echipa didactica a Liceului Teoretic Ion Cantacuzino.",
};

export default function ProfesoriPage() {
  const teachers = getAllTeachers();

  return (
    <Layout
      title="Profesori"
      description="Cadre didactice cu experienta, implicate in formarea academica si umana a elevilor."
      breadcrumbs={[{ label: "Profesori" }]}
    >
      <TeacherDirectory teachers={teachers} />
    </Layout>
  );
}
