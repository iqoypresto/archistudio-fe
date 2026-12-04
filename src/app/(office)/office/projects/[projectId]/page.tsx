import type { Metadata } from "next";
import { ProjectDetailContent } from "@/components/office/project/ProjectDetailContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Proyek | ArchiStudio Office",
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectDetailContent projectId={projectId} />;
}
