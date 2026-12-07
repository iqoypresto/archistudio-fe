import { SupervisorCommsList } from "@/workspaces/fields/supervisor/features/projects/components/SupervisorCommsList";

export const instant = false;

export default async function SupervisorProjectCommsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <SupervisorCommsList projectId={projectId} />;
}
