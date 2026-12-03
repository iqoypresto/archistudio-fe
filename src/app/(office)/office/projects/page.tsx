import type { Metadata } from "next";
import { ProjectListContent } from "@/components/office/project/ProjectListContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Daftar Proyek | ArchiStudio Office",
};

export default function OfficeProjectsPage() {
  return <ProjectListContent />;
}
