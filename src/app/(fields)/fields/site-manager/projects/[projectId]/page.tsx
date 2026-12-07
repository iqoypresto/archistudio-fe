import { SiteManagerProjectDetailContent } from "@/workspaces/fields/site-manager/features/projects/components/SiteManagerProjectDetailContent";

export default async function SiteManagerProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <SiteManagerProjectDetailContent projectId={projectId} />;
}
