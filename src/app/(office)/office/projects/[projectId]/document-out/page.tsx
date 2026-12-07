import type { Metadata } from "next";
import { DocumentOutContent } from "@/workspaces/office/features/projects/components/document-out/DocumentOutContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Dokumen Keluar | ArchiStudio Office",
};

export default async function ProjectDocumentsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <DocumentOutContent projectId={projectId} />;
}
