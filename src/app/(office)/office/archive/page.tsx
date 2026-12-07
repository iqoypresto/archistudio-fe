import type { Metadata } from "next";
import { ProjectArchiveContent } from "@/workspaces/office/features/projects/components/ProjectArchiveContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Arsip Proyek | ArchiStudio Office",
};

export default function ProjectArchivePage() {
  return <ProjectArchiveContent />;
}
