import type { Metadata } from "next";
import { CommsContent } from "@/workspaces/office/features/projects/components/comms/CommsContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Comms In | ArchiStudio Office",
};

export default async function ProjectCommsInPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <CommsContent projectId={projectId} fixedDirection="INBOUND" />;
}
