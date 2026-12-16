import type { Metadata } from "next";
import { ManagerProjectFiles } from "@/workspaces/fields/site-manager/features/projects/components/ManagerProjectFiles";

export const metadata: Metadata = { title: "Drawing Proyek" };

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
 const { projectId } = await params; return <ManagerProjectFiles projectId={projectId} kind="drawings" />;
}
