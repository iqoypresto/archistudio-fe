import type { Metadata } from "next";
import { SiteManagerProjectList } from "@/workspaces/fields/site-manager/features/projects/components/SiteManagerProjectList";

export const metadata: Metadata = {
  title: "Daftar Proyek",
};

export default function SiteManagerProjectsPage() {
  return <SiteManagerProjectList />;
}
