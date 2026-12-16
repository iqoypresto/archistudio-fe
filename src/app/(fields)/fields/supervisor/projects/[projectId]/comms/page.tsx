import type { Metadata } from "next";
import { SupervisorCommsList } from "@/workspaces/fields/supervisor/features/projects/components/SupervisorCommsList";

export const instant = false;

export const metadata: Metadata = {
  title: "Komunikasi Proyek",
};

export default async function SupervisorProjectCommsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <SupervisorCommsList projectId={projectId} />;
}
