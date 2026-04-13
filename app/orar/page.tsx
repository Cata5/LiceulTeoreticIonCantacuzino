import type { Metadata } from "next";

import OrarTableClient from "@/components/shared/OrarTableClient";
import Layout from "@/components/Layout";
import {
  getAllClasses,
  getSchedulePdfUrl,
  getTimetableRows,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Orar",
  description: "Orarul claselor si intervalele orare pentru cursuri.",
};

export default function OrarPage() {
  const allClasses = getAllClasses();
  const timetableRows = getTimetableRows();
  const schedulePdfUrl = getSchedulePdfUrl();

  return (
    <Layout
      title="Orar"
      description="Consultati intervalele orare si repartizarea orientativa pe clase."
      breadcrumbs={[{ label: "Orar" }]}
    >
      <div className="mt-8">
        <OrarTableClient
          rows={timetableRows}
          classes={allClasses}
          schedulePdfUrl={schedulePdfUrl}
        />
      </div>
    </Layout>
  );
}
