import type { Metadata } from "next";
import { DrawingGalleryContent } from "@/workspaces/office/features/projects/components/drawing/DrawingGalleryContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Drawing Proyek | ArchiStudio Office",
};

export default async function DrawingsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <DrawingGalleryContent projectId={projectId} />;
}
